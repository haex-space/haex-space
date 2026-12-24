import { test } from "node:test";
import assert from "node:assert/strict";
import { errorMessage, isNotFoundError } from "../app/utils/errorMessage.ts";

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

test("tells a missing thing from any other failure", () => {
  assert.equal(isNotFoundError(Object.assign(new Error("No publisher"), { statusCode: 404 })), true);
  assert.equal(isNotFoundError(Object.assign(new Error("Request failed"), { statusCode: 500 })), false);
  assert.equal(isNotFoundError(new TypeError("Failed to fetch")), false);
});
