import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, mock, test } from "node:test";

// The storage directory is read when the module loads
const releasesDir = fs.mkdtempSync(path.join(os.tmpdir(), "install-methods-"));
process.env.RELEASES_STORAGE_PATH = releasesDir;

const { getInstallMethods } = await import("../server/utils/install-methods.ts");
const { parseInstallMethods } = await import("../shared/utils/install-methods.ts");

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const commands = { install: "sudo apt install haex-vault \\\n  # as released", update: "sudo apt upgrade" };
const fixture = { version: 1, methods: [{ id: "apt", platform: "linux", kind: "repository", commands }] };

test("refuses other format versions and malformed files", () => {
  for (const text of [
    "not json",
    "null",
    JSON.stringify({ ...fixture, version: 2 }),
    JSON.stringify({ version: 1 }),
    JSON.stringify({ version: 1, methods: [{ id: "apt" }] }),
    JSON.stringify({ version: 1, methods: [{ ...fixture.methods[0], commands: { install: "x" } }] }),
  ]) {
    assert.equal(parseInstallMethods(text), null, text);
  }
});

test("serves the released file and keeps it over an unusable successor", async () => {
  mock.timers.enable({ apis: ["Date"], now: 0 });
  let body = JSON.stringify(fixture);
  globalThis.fetch = async () => new Response(body);
  assert.deepEqual(await getInstallMethods(), fixture);

  body = JSON.stringify({ ...fixture, version: 2 });
  mock.timers.tick(10 * 60 * 1000);
  assert.deepEqual(await getInstallMethods(), fixture);
  mock.timers.reset();
});

// The page must have no second source of commands next to the released file
test("the page holds no install command of its own", () => {
  for (const file of ["../app/pages/install/index.vue", "../app/composables/useInstallMethods.ts"]) {
    const source = fs.readFileSync(new URL(file, import.meta.url), "utf-8");
    assert.doesNotMatch(source, /\bsudo |\bbrew |(apt|rpm|arch)\.haex\.space/, file);
  }
});
