# Squarespace setup for Red Rock Valet

For the complete current setup order, use the [owner launch checklist](launch-checklist.md). This page is an additional DNS reference, checked against official documentation on September 12, 2026.

`redrockvalet.com` currently serves the Squarespace Coming Soon page. The planned automated sender is `inquiries@redrockvalet.com`; inquiry notifications go to `redrockvalet.requests@gmail.com`. Email verification can happen now. Website launch still requires a provisioned Supabase project, production configuration, and successful live form checks. The request persistence fixes and migration are now included in the repository.

To verify sending with Resend:

1. Open **Domains** in Resend and add or select `redrockvalet.com`. Open its **Records** tab and copy the required sending records from that domain. Older configurations show DKIM TXT plus SPF TXT and a return-path MX; newer domains may show CNAME records instead. Add exactly the displayed types and values. [Resend domain records](https://resend.com/docs/knowledge-base/how-do-i-avoid-conflicting-with-my-mx-records).
2. In the [Squarespace domains dashboard](https://account.squarespace.com/domains), select `redrockvalet.com`, then **DNS → DNS Settings → Custom Records → Add record**. Save a copy of the existing records first. Keep the website A/AAAA/`www` records and existing mailbox MX records. [Squarespace DNS settings](https://support.squarespace.com/hc/en-us/articles/360002101888-Edit-your-domain-s-DNS-records).
3. Enter each Resend row using the mapping below, then **Save**. [Squarespace email DNS fields](https://support.squarespace.com/hc/en-us/articles/31120985010957-DNS-records-for-email).

| Squarespace field | Value to enter |
| --- | --- |
| **Host / Name** | Resend's **Name**, without the trailing `.redrockvalet.com`. For example, `resend._domainkey.redrockvalet.com` becomes `resend._domainkey`; a root-domain name becomes `@`. |
| **Type** | The exact displayed type: TXT, MX, or CNAME. |
| **Data / Content** | Resend's complete **Content / Value**. Squarespace calls this **Text** for TXT, **Mail Server** for MX, and **Data** for CNAME. Do not shorten these values. |
| **Priority** | Resend's displayed priority for MX only. |
| **TTL** | Squarespace's default unless Resend specifies otherwise. |

Squarespace appends the domain to record names automatically. Copy generated keys and destinations from your dashboard; this guide intentionally supplies none. [Name formatting](https://support.squarespace.com/hc/en-us/articles/31120980444429-Adding-TXT-records).

4. Leave optional **Receiving / Inbound** disabled. Gmail receives the app's notifications; Resend inbound would reroute mail for its configured domain. A sending return-path MX belongs at its displayed subdomain, not automatically at `@`. If a CNAME conflicts with existing records, choose an unused return-path subdomain in Resend instead of deleting active mail records. [Resend MX conflicts](https://resend.com/docs/knowledge-base/how-do-i-avoid-conflicting-with-my-mx-records).
5. In Resend, click **Verify DNS Records**. Verification is often quick but can take up to 72 hours. Recheck names, types, and complete values if it stays pending. After backend setup, test actual notification delivery to Gmail. [Resend's Squarespace guide](https://resend.com/docs/knowledge-base/squarespace).

For the later website cutover:

1. Deploy this Next.js app to a compatible host; the project plan uses Vercel. Squarespace can remain the registrar and DNS provider while Vercel runs the app. Choose a plan permitting commercial use: Vercel Hobby is restricted to personal, noncommercial projects. [Vercel plans](https://vercel.com/docs/plans/hobby).
2. Configure production secrets privately in the hosting dashboard and test the preview, including persistence and email delivery, before changing website DNS.
3. In Vercel **Project → Settings → Domains**, add `redrockvalet.com` and `www.redrockvalet.com`. Use its current assigned **A** value for `@` and **CNAME** destination for `www`; configure the preferred-domain redirect. [Vercel domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
4. In Squarespace, replace only conflicting website records with those assigned values. Keep mail and verification records. Check both HTTPS addresses and form delivery after propagation. [Squarespace website DNS](https://support.squarespace.com/hc/en-us/articles/31119879125645-DNS-records-for-web-hosting).
