import * as crypto from "node:crypto";
import { syncRelease, type RemoteRelease } from "../../utils/release-storage";

interface WebhookPayload {
  action?: string;
  release?: RemoteRelease;
}

/**
 * Verifies the GitHub webhook signature
 */
function verifySignature(
  payload: string,
  signature: string | undefined,
  secret: string
): boolean {
  if (!signature) return false;

  const hmac = crypto.createHmac("sha256", secret);
  const expected = Buffer.from("sha256=" + hmac.update(payload).digest("hex"));
  const provided = Buffer.from(signature);

  // timingSafeEqual throws on a length mismatch
  return (
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected)
  );
}

export default defineEventHandler(async (event) => {
  const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("[Webhook] GITHUB_WEBHOOK_SECRET not configured");
    throw createError({
      statusCode: 500,
      message: "Webhook not configured",
    });
  }

  // Get raw body for signature verification
  const rawBody = await readRawBody(event);
  if (!rawBody) {
    throw createError({
      statusCode: 400,
      message: "Empty request body",
    });
  }

  // Verify GitHub signature
  const signature = getHeader(event, "x-hub-signature-256");
  if (!verifySignature(rawBody, signature, webhookSecret)) {
    console.warn("[Webhook] Invalid signature");
    throw createError({
      statusCode: 401,
      message: "Invalid signature",
    });
  }

  // Parse payload
  const payload: WebhookPayload = JSON.parse(rawBody);

  // Only handle published releases
  const release = payload.release;
  if (
    payload.action !== "published" ||
    typeof release?.tag_name !== "string" ||
    !Array.isArray(release.assets)
  ) {
    console.log(`[Webhook] Ignoring action: ${payload.action}`);
    return { status: "ignored", action: payload.action };
  }

  console.log(`[Webhook] Processing release: ${release.tag_name}`);

  // A release without stored assets must not replace the mirrored one
  if (!(await syncRelease(release))) {
    return { status: "skipped", tag_name: release.tag_name };
  }

  return { status: "success", tag_name: release.tag_name };
});
