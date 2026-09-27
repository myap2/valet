-- Contact-only launch schema. Apply once to a new Supabase project via SQL Editor
-- or `supabase db push`. This migration never exposes customer records publicly.
begin;

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  idempotency_token uuid not null unique,
  reference_code text not null unique check (length(reference_code) between 5 and 80),
  customer_name text not null check (length(customer_name) between 2 and 100),
  email text not null check (length(email) between 3 and 254),
  phone text not null check (length(phone) between 7 and 30),
  message text not null check (length(message) between 10 and 4000),
  status text not null default 'new' check (status in ('new','contacted','quote_sent','follow_up','won','lost')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.email_deliveries (
  id uuid primary key default gen_random_uuid(),
  contact_submission_id uuid not null references public.contact_submissions(id) on delete cascade,
  recipient_kind text not null check (recipient_kind in ('company','customer')),
  recipient text not null check (length(recipient) between 3 and 254),
  -- Save the exact provider payload so later template/config changes cannot alter
  -- the body associated with a Resend idempotency key.
  email_payload jsonb not null check (
    coalesce(jsonb_typeof(email_payload) = 'object'
    and jsonb_typeof(email_payload -> 'to') = 'string'
    and length(email_payload ->> 'to') between 3 and 254
    and jsonb_typeof(email_payload -> 'from') = 'string'
    and length(email_payload ->> 'from') > 0
    and jsonb_typeof(email_payload -> 'replyTo') = 'string'
    and length(email_payload ->> 'replyTo') between 3 and 254
    and jsonb_typeof(email_payload -> 'subject') = 'string'
    and length(email_payload ->> 'subject') > 0
    and jsonb_typeof(email_payload -> 'text') = 'string'
    and length(email_payload ->> 'text') > 0
    ,false)
  ),
  idempotency_key text not null unique,
  resend_message_id text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  status text not null default 'pending' check (status in ('pending','processing','sent','manual_review')),
  last_error_summary text,
  first_attempt_at timestamptz,
  next_attempt_at timestamptz not null default now(),
  lease_token uuid,
  lease_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (contact_submission_id, recipient_kind)
);

create index email_deliveries_pending_idx on public.email_deliveries (next_attempt_at,created_at)
  where status in ('pending','processing');

create table public.form_rate_limits (
  request_key text not null,
  form_kind text not null,
  bucket_start timestamptz not null,
  count integer not null check (count >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (request_key,form_kind,bucket_start)
);
create index form_rate_limits_expiry_idx on public.form_rate_limits (bucket_start);

alter table public.contact_submissions enable row level security;
alter table public.email_deliveries enable row level security;
alter table public.form_rate_limits enable row level security;
-- No anonymous/authenticated policies are intentional: all writes go through
-- server-side service-role RPC calls; Supabase dashboard access is administrative.
revoke all on public.contact_submissions,public.email_deliveries,public.form_rate_limits from public,anon,authenticated;
grant select,insert,update,delete on public.contact_submissions,public.email_deliveries,public.form_rate_limits to service_role;

create function public.accept_contact_submission(
  p_idempotency_token text,
  p_reference_code text,
  p_customer_name text,
  p_email text,
  p_phone text,
  p_message text,
  p_company_email jsonb,
  p_customer_email jsonb
) returns table (id uuid,reference_code text,duplicate boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  saved public.contact_submissions%rowtype;
  inserted_count integer;
begin
  insert into public.contact_submissions (idempotency_token,reference_code,customer_name,email,phone,message)
  values (p_idempotency_token::uuid,p_reference_code,p_customer_name,p_email,p_phone,p_message)
  on conflict on constraint contact_submissions_idempotency_token_key do nothing
  returning * into saved;
  get diagnostics inserted_count = row_count;

  if inserted_count = 0 then
    -- A separate statement sees the winning concurrent transaction after the
    -- unique constraint waits for it to commit. Never reuse a losing reference.
    select s.* into strict saved from public.contact_submissions s
    where s.idempotency_token = p_idempotency_token::uuid for update;
    if saved.customer_name is distinct from p_customer_name
      or saved.email is distinct from p_email
      or saved.phone is distinct from p_phone
      or saved.message is distinct from p_message then
      raise exception using errcode = '22023',message = 'submission_token_payload_mismatch';
    end if;
    return query select saved.id,saved.reference_code,true;
    return;
  end if;

  insert into public.email_deliveries
    (contact_submission_id,recipient_kind,recipient,email_payload,idempotency_key)
  values
    (saved.id,'company',p_company_email ->> 'to',p_company_email,'contact/' || saved.id::text || '/company'),
    (saved.id,'customer',p_customer_email ->> 'to',p_customer_email,'contact/' || saved.id::text || '/customer');
  return query select saved.id,saved.reference_code,false;
end;
$$;

create function public.consume_form_rate_limit(
  p_key text,p_form_kind text,p_limit integer,p_window_start timestamptz
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  allowed boolean := false;
begin
  if p_key is null or length(p_key) <> 64 or p_form_kind is null or length(p_form_kind) not between 1 and 80
    or p_limit is null or p_limit not between 1 and 10000 or p_window_start is null then
    raise exception using errcode = '22023',message = 'invalid_rate_limit_configuration';
  end if;
  -- Limit retention of hashed client identifiers to recent rate-limit buckets.
  delete from public.form_rate_limits where bucket_start < p_window_start - interval '2 days';
  insert into public.form_rate_limits as existing (request_key,form_kind,bucket_start,count)
    values (p_key,p_form_kind,p_window_start,1)
  on conflict (request_key,form_kind,bucket_start) do update
    set count = existing.count + 1,updated_at = now()
    where existing.count < p_limit
  returning true into allowed;
  return coalesce(allowed,false);
end;
$$;

create function public.claim_contact_email_deliveries(p_submission_id uuid default null,p_limit integer default 10)
returns table (
  id uuid,lease_token uuid,recipient_kind text,email_payload jsonb,idempotency_key text,
  submission_id uuid,attempt_count integer,first_attempt_at timestamptz
)
language plpgsql security definer set search_path = ''
as $$
begin
  if p_limit is null or p_limit not between 1 and 50 then
    raise exception using errcode = '22023',message = 'invalid_delivery_batch_size';
  end if;

  -- Resend remembers a key for 24h. Stop automated retries at 23h: after a crash
  -- we cannot know whether the provider accepted an earlier request. The owner
  -- must reconcile the provider log before any new send after this threshold.
  with expired as (
    select d.id from public.email_deliveries d
    where (p_submission_id is null or d.contact_submission_id = p_submission_id)
      and d.status in ('pending','processing')
      and d.first_attempt_at <= now() - interval '23 hours'
      and (d.lease_expires_at is null or d.lease_expires_at <= now())
    order by d.created_at for update skip locked limit 100
  )
  update public.email_deliveries d
    set status = 'manual_review',last_error_summary = 'idempotency_window_expiring',
        lease_token = null,lease_expires_at = null,updated_at = now()
    from expired e where d.id = e.id;

  return query
  with candidates as (
    select d.id from public.email_deliveries d
    where (p_submission_id is null or d.contact_submission_id = p_submission_id)
      and ((d.status = 'pending' and d.next_attempt_at <= now())
        or (d.status = 'processing' and d.lease_expires_at <= now()))
      and (d.first_attempt_at is null or d.first_attempt_at > now() - interval '23 hours')
    order by d.created_at,d.id for update skip locked limit p_limit
  )
  update public.email_deliveries d
    set status = 'processing',lease_token = gen_random_uuid(),lease_expires_at = now() + interval '120 seconds',
        attempt_count = d.attempt_count + 1,first_attempt_at = coalesce(d.first_attempt_at,now()),updated_at = now()
    from candidates c where d.id = c.id
  returning d.id,d.lease_token,d.recipient_kind,d.email_payload,d.idempotency_key,
    d.contact_submission_id,d.attempt_count,d.first_attempt_at;
end;
$$;

create function public.finish_contact_email_delivery(
  p_delivery_id uuid,p_lease_token uuid,p_status text,p_resend_message_id text default null,p_error_summary text default null
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  finished boolean := false;
begin
  if p_status is null or p_status not in ('sent','retry','manual_review') then
    raise exception using errcode = '22023',message = 'invalid_delivery_result';
  end if;
  if p_status = 'sent' and (p_resend_message_id is null or length(p_resend_message_id) = 0) then
    raise exception using errcode = '22023',message = 'provider_message_id_required';
  end if;
  update public.email_deliveries d
    set status = case when p_status = 'retry' then 'pending' else p_status end,
        resend_message_id = case when p_status = 'sent' then p_resend_message_id else d.resend_message_id end,
        last_error_summary = case when p_status = 'sent' then null else left(p_error_summary,200) end,
        next_attempt_at = case when p_status = 'retry'
          then now() + make_interval(secs => least(3600,60 * power(2,least(d.attempt_count - 1,6)))::integer)
          else d.next_attempt_at end,
        lease_token = null,lease_expires_at = null,updated_at = now()
    where d.id = p_delivery_id and d.lease_token = p_lease_token
      and d.status = 'processing' and d.lease_expires_at > now()
  returning true into finished;
  return coalesce(finished,false);
end;
$$;

create function public.get_contact_submission_notification(p_submission_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select count(*) = 2 and coalesce(bool_and(d.status = 'sent'),false)
  from public.email_deliveries d where d.contact_submission_id = p_submission_id;
$$;

revoke all on function public.accept_contact_submission(text,text,text,text,text,text,jsonb,jsonb) from public,anon,authenticated;
revoke all on function public.consume_form_rate_limit(text,text,integer,timestamptz) from public,anon,authenticated;
revoke all on function public.claim_contact_email_deliveries(uuid,integer) from public,anon,authenticated;
revoke all on function public.finish_contact_email_delivery(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.get_contact_submission_notification(uuid) from public,anon,authenticated;
grant execute on function public.accept_contact_submission(text,text,text,text,text,text,jsonb,jsonb) to service_role;
grant execute on function public.consume_form_rate_limit(text,text,integer,timestamptz) to service_role;
grant execute on function public.claim_contact_email_deliveries(uuid,integer) to service_role;
grant execute on function public.finish_contact_email_delivery(uuid,uuid,text,text,text) to service_role;
grant execute on function public.get_contact_submission_notification(uuid) to service_role;

comment on table public.contact_submissions is 'Private customer requests; successful acceptance includes two durable outbox records.';
comment on table public.email_deliveries is 'Private delivery outbox. manual_review requires reconciling Resend logs before any further send.';

commit;
