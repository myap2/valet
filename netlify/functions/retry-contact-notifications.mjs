// Scheduled functions receive trusted deployment metadata from Netlify.
// Do not use request.url or the custom domain: DNS may still point at Vercel.
export default async function retryContactNotifications(_request, context) {
  if (context?.deploy?.context !== "production" || context.deploy.published !== true) return;

  const secret = process.env.CRON_SECRET;
  const deployId = context.deploy.id;
  const siteName = context.site?.name;
  if (!secret || secret.length < 32 || /change.this|placeholder|replace.me/i.test(secret)
    || typeof deployId !== "string" || !/^[a-z0-9]+$/i.test(deployId)
    || typeof siteName !== "string" || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(siteName)) {
    throw new Error("Notification retry configuration unavailable.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(
      `https://${deployId}--${siteName}.netlify.app/api/internal/retry-contact-notifications?limit=2`,
      { headers: { authorization: `Bearer ${secret}` }, redirect: "error", signal: controller.signal },
    );
    if (!response.ok) throw new Error("Worker unavailable.");
    const result = await response.json();
    if (!result || !["attempted", "sent", "pending", "manualReview"].every(
      (key) => Number.isInteger(result[key]) && result[key] >= 0,
    )) throw new Error("Unexpected worker response.");
  } catch {
    // A timeout cannot undo a saved inquiry. Delivery leases and idempotency
    // allow the next scheduled run to recover without blindly re-sending mail.
    throw new Error("Notification retry failed. Check the protected worker and delivery queue.");
  } finally {
    clearTimeout(timer);
  }
}

export const config = { schedule: "*/10 * * * *" };
