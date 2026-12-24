import { test } from "node:test";
import assert from "node:assert/strict";
import { errorMessage } from "../app/utils/errorMessage.ts";

test("takes the message of an error", () => {
  assert.equal(errorMessage(new Error("Version already exists")), "Version already exists");
});

test("takes a thrown string", () => {
  assert.equal(errorMessage("offline"), "offline");
});

test("gives nothing when there is nothing to say", () => {
  assert.equal(errorMessage(new Error("")), undefined);
  assert.equal(errorMessage({ code: 500 }), undefined);
  assert.equal(errorMessage(null), undefined);
});
