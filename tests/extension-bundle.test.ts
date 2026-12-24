import { test } from "node:test";
import assert from "node:assert/strict";
import { isSignatureFor, parseManifest } from "../app/utils/extensionBundle.ts";

const manifest = { name: "notes", version: "1.0.0", publicKey: "ab12" };

test("accepts a manifest with name, version and public key, and keeps its other fields", () => {
  assert.deepEqual(parseManifest(JSON.stringify({ ...manifest, icon: "icon.png" })), { ...manifest, icon: "icon.png" });
});

test("refuses a manifest without one of the required fields", () => {
  for (const field of ["name", "version", "publicKey"]) {
    assert.equal(parseManifest(JSON.stringify({ ...manifest, [field]: "" })), null, `empty ${field}`);
    assert.equal(parseManifest(JSON.stringify({ ...manifest, [field]: undefined })), null, `missing ${field}`);
  }
  assert.equal(parseManifest("[]"), null);
  assert.equal(parseManifest("null"), null);
});

test("accepts only a signature in the current format and for the same key", () => {
  const signature = { format: "haextension-bundle/2", publicKey: "ab12" };
  assert.equal(isSignatureFor(JSON.stringify(signature), "ab12"), true);
  assert.equal(isSignatureFor(JSON.stringify(signature), "cd34"), false);
  assert.equal(isSignatureFor(JSON.stringify({ ...signature, format: "haextension-bundle/1" }), "ab12"), false);
  assert.equal(isSignatureFor("null", "ab12"), false);
});
