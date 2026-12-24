import * as crypto from "node:crypto";

/**
 * Verifies the GitHub webhook signature
 */
export function verifySignature(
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
