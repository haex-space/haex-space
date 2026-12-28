import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, test } from "node:test";

// The storage directory is read when the module loads
const releasesDir = fs.mkdtempSync(path.join(os.tmpdir(), "install-methods-"));
process.env.RELEASES_STORAGE_PATH = releasesDir;

const { getInstallMethods } = await import("../server/utils/install-methods.ts");
const { parseInstallMethods } = await import("../shared/utils/install-methods.ts");
const storage = await import("../server/utils/release-storage.ts");

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const commands = { install: "sudo apt install haex-vault \\\n  # as released", update: "sudo apt upgrade" };
const fixture = { version: 1, methods: [{ id: "apt", platform: "linux", kind: "repository", commands }] };

/** Mirrors a stable release whose install-methods.json has this content */
function mirror(tag: string, content: string) {
  fs.mkdirSync(storage.getReleasePath(tag), { recursive: true });
  fs.writeFileSync(storage.getAssetFilePath(tag, "install-methods.json"), content);
  storage.saveReleaseMetadata([
    {
      tag_name: tag,
      prerelease: false,
      published_at: "2026-01-01T00:00:00Z",
      assets: [{ name: "install-methods.json", size: content.length, downloadUrl: "unused" }],
    },
  ]);
}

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

test("takes the file from GitHub without a mirrored release", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify(fixture));
  assert.deepEqual(await getInstallMethods(), fixture);
});

test("serves the mirrored file and keeps it over an unusable successor", async () => {
  const mirrored = { ...fixture, methods: [{ ...fixture.methods[0], commands: { ...commands, update: "mirrored" } }] };
  mirror("v1.0.0", JSON.stringify(mirrored));
  assert.deepEqual(await getInstallMethods(), mirrored);

  mirror("v2.0.0", JSON.stringify({ ...fixture, version: 2 }));
  assert.deepEqual(await getInstallMethods(), mirrored);
});

// The page must have no second source of commands next to the released file
test("the page holds no install command of its own", () => {
  for (const file of ["../app/pages/install/index.vue", "../app/composables/useInstallMethods.ts"]) {
    const source = fs.readFileSync(new URL(file, import.meta.url), "utf-8");
    assert.doesNotMatch(source, /\bsudo |\bbrew |(apt|rpm|arch)\.haex\.space/, file);
  }
});
