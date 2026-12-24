import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifySignature } from "../server/utils/webhook-signature.ts";

const secret = "webhook-secret";
const body = '{"action":"published"}';
const sign = (payload: string, key: string) =>
  `sha256=${createHmac("sha256", key).update(payload).digest("hex")}`;

test("accepts the signature GitHub sends for the body", () => {
  assert.equal(verifySignature(body, sign(body, secret), secret), true);
});

test("refuses a missing, malformed or foreign signature", () => {
  assert.equal(verifySignature(body, undefined, secret), false);
  assert.equal(verifySignature(body, "", secret), false);
  assert.equal(verifySignature(body, "sha256=00", secret), false);
  assert.equal(verifySignature(body, sign(body, "other-secret"), secret), false);
});

test("refuses a body that was changed after signing", () => {
  assert.equal(verifySignature(`${body} `, sign(body, secret), secret), false);
});
