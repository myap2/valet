// @vitest-environment node
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const migrationPath = new URL("./migrations/202609120001_contact_request_delivery.sql", import.meta.url);
let db: PGlite;

const companyEmail = { from: "inquiries@example.com", to: "owner@example.com", replyTo: "guest@example.com", subject: "A request", text: "The original owner notification" };
const customerEmail = { from: "inquiries@example.com", to: "guest@example.com", replyTo: "owner@example.com", subject: "Your request", text: "The original acknowledgment" };

type Accepted = { id: string; reference_code: string; duplicate: boolean };
type Claimed = { id: string; lease_token: string; recipient_kind: string; email_payload: typeof companyEmail; idempotency_key: string; submission_id: string; attempt_count: number; first_attempt_at: Date };

async function accept(overrides: { token?: string; reference?: string; message?: string; customerPayload?: unknown } = {}) {
  const result = await db.query<Accepted>(
    "select * from public.accept_contact_submission($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)",
    [overrides.token ?? randomUUID(), overrides.reference ?? `RRV-${randomUUID().slice(0, 8).toUpperCase()}`, "Guest Name", "guest@example.com", "3852888065", overrides.message ?? "Please help with valet for our event.", JSON.stringify(companyEmail), JSON.stringify(overrides.customerPayload ?? customerEmail)],
  );
  return result.rows[0];
}

async function claim(submissionId: string | null = null, limit = 10) {
  return (await db.query<Claimed>("select * from public.claim_contact_email_deliveries($1::uuid,$2)", [submissionId, limit])).rows;
}

async function finish(delivery: Claimed, status: "sent" | "retry" | "manual_review", leaseToken = delivery.lease_token) {
  return (await db.query<{ finished: boolean }>("select public.finish_contact_email_delivery($1,$2,$3,$4,$5) as finished", [delivery.id, leaseToken, status, status === "sent" ? "resend-test-id" : null, status === "retry" ? "provider_unavailable" : null])).rows[0].finished;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;");
  await db.exec(await readFile(migrationPath, "utf8"));
}, 30_000);

afterAll(async () => { await db.close(); });
beforeEach(async () => {
  await db.exec("reset role;");
  await db.exec("truncate public.contact_submissions, public.email_deliveries, public.form_rate_limits cascade;");
});

describe("contact request PostgreSQL migration", () => {
  it("atomically saves a lead and both original email payloads", async () => {
    const saved = await accept();
    expect(saved.duplicate).toBe(false);
    const deliveries = await db.query<{ recipient_kind: string; email_payload: unknown }>("select recipient_kind,email_payload from public.email_deliveries where contact_submission_id=$1 order by recipient_kind", [saved.id]);
    expect(deliveries.rows).toEqual([{ recipient_kind: "company", email_payload: companyEmail }, { recipient_kind: "customer", email_payload: customerEmail }]);
  });

  it("returns the original reference for retries without duplicating records", async () => {
    const token = randomUUID();
    const first = await accept({ token, reference: "RRV-ORIGINAL" });
    const duplicates = await Promise.all(Array.from({ length: 8 }, () => accept({ token, reference: "RRV-CHANGED" })));
    expect(duplicates).toEqual(Array.from({ length: 8 }, () => ({ ...first, duplicate: true })));
    const counts = await db.query<{ leads: number; deliveries: number }>("select (select count(*)::int from public.contact_submissions) leads,(select count(*)::int from public.email_deliveries) deliveries");
    expect(counts.rows[0]).toEqual({ leads: 1, deliveries: 2 });
  });

  it("keeps the original payload when configuration or templates change on a retry", async () => {
    const token = randomUUID();
    const first = await accept({ token });
    await accept({ token, customerPayload: { ...customerEmail, from: "changed@example.com", text: "New template" } });
    const deliveries = await claim(first.id);
    expect(deliveries.find((delivery) => delivery.recipient_kind === "customer")?.email_payload).toEqual(customerEmail);
  });

  it("rejects a reused token with different details without changing the saved lead", async () => {
    const token = randomUUID();
    const first = await accept({ token });
    await expect(accept({ token, message: "Different event request using a previous token." })).rejects.toMatchObject({ code: "22023" });
    const row = await db.query<{ message: string }>("select message from public.contact_submissions where id=$1", [first.id]);
    expect(row.rows[0].message).toBe("Please help with valet for our event.");
  });

  it("rolls back the lead when a delivery cannot be saved", async () => {
    await expect(accept({ customerPayload: { ...customerEmail, to: "" } })).rejects.toBeDefined();
    const count = await db.query<{ leads: number }>("select count(*)::int as leads from public.contact_submissions");
    expect(count.rows[0].leads).toBe(0);
  });

  it.each(["from", "replyTo", "subject", "text"])("rejects a provider payload missing %s instead of queuing undeliverable mail", async (key) => {
    const incompletePayload: Record<string, string> = { ...customerEmail };
    delete incompletePayload[key];
    await expect(accept({ customerPayload: incompletePayload })).rejects.toMatchObject({ code: "23514" });
  });

  it("caps a shared rate bucket and permits a new window independently", async () => {
    const consume = (window = "2026-09-12T12:00:00Z") => db.query<{ allowed: boolean }>("select public.consume_form_rate_limit($1,'contact',3,$2::timestamptz) allowed", ["a".repeat(64), window]);
    const results = await Promise.all(Array.from({ length: 6 }, () => consume()));
    expect(results.map((result) => result.rows[0].allowed)).toEqual([true, true, true, false, false, false]);
    expect((await consume("2026-09-12T13:00:00Z")).rows[0].allowed).toBe(true);
    const rows = await db.query<{ count: number }>("select count from public.form_rate_limits order by bucket_start");
    expect(rows.rows).toEqual([{ count: 3 }, { count: 1 }]);
  });

  it("leases deliveries once and keeps the same payload and key after a crash", async () => {
    const saved = await accept();
    const first = await claim(saved.id);
    expect(first).toHaveLength(2);
    expect(await claim(saved.id)).toEqual([]);
    await db.query("update public.email_deliveries set lease_expires_at=now()-interval '1 second' where contact_submission_id=$1", [saved.id]);
    const second = await claim(saved.id);
    expect(second).toHaveLength(2);
    for (const delivery of second) {
      const previous = first.find((item) => item.id === delivery.id)!;
      expect(delivery.idempotency_key).toBe(previous.idempotency_key);
      expect(delivery.email_payload).toEqual(previous.email_payload);
      expect(delivery.lease_token).not.toBe(previous.lease_token);
      expect(delivery.attempt_count).toBe(2);
      expect(await finish(delivery, "sent", previous.lease_token)).toBe(false);
    }
  });

  it("retries only failed recipients and reports sent only after both finish", async () => {
    const saved = await accept();
    const deliveries = await claim(saved.id);
    await finish(deliveries[0], "sent");
    await finish(deliveries[1], "retry");
    const notification = () => db.query<{ sent: boolean }>("select public.get_contact_submission_notification($1) sent", [saved.id]);
    expect((await notification()).rows[0].sent).toBe(false);
    expect(await claim(saved.id)).toHaveLength(0);
    await db.query("update public.email_deliveries set next_attempt_at=now()-interval '1 second' where id=$1", [deliveries[1].id]);
    const retry = await claim(saved.id);
    expect(retry).toHaveLength(1);
    expect(retry[0].id).toBe(deliveries[1].id);
    expect(await finish(retry[0], "sent")).toBe(true);
    expect((await notification()).rows[0].sent).toBe(true);
    expect(await claim(saved.id)).toHaveLength(0);
  });

  it("does not let a worker finish after its lease has expired", async () => {
    const saved = await accept();
    const deliveries = await claim(saved.id);
    await db.query("update public.email_deliveries set lease_expires_at=now()-interval '1 second' where id=$1", [deliveries[0].id]);
    expect(await finish(deliveries[0], "sent")).toBe(false);
    const status = await db.query<{ status: string }>("select status from public.email_deliveries where id=$1", [deliveries[0].id]);
    expect(status.rows[0].status).toBe("processing");
  });

  it("holds ambiguous deliveries for manual review before the provider key expires", async () => {
    const saved = await accept();
    await claim(saved.id);
    await db.query("update public.email_deliveries set first_attempt_at=now()-interval '23 hours',lease_expires_at=now()-interval '1 second' where contact_submission_id=$1", [saved.id]);
    expect(await claim(saved.id)).toEqual([]);
    const states = await db.query<{ status: string }>("select status from public.email_deliveries where contact_submission_id=$1", [saved.id]);
    expect(states.rows).toEqual([{ status: "manual_review" }, { status: "manual_review" }]);
  });

  it.each(["anon", "authenticated"])("denies %s access to lead data and privileged RPCs", async (role) => {
    await db.exec(`set role ${role}`);
    await expect(db.query("select * from public.contact_submissions")).rejects.toMatchObject({ code: "42501" });
    await expect(db.query("select * from public.claim_contact_email_deliveries() ")).rejects.toMatchObject({ code: "42501" });
    await expect(accept()).rejects.toMatchObject({ code: "42501" });
  });

  it("still hides customer rows through RLS if a public SELECT grant is added accidentally", async () => {
    await accept();
    await db.exec("grant select on public.contact_submissions to anon; set role anon");
    try {
      expect((await db.query("select * from public.contact_submissions")).rows).toEqual([]);
    } finally {
      await db.exec("reset role; revoke select on public.contact_submissions from anon");
    }
  });

  it("allows the private service role to accept and process requests", async () => {
    await db.exec("set role service_role");
    const saved = await accept();
    expect(await claim(saved.id)).toHaveLength(2);
  });
});
