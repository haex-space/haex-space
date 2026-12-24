import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

// The storage directory is read when the module loads
const releasesDir = fs.mkdtempSync(path.join(os.tmpdir(), "releases-"));
process.env.RELEASES_STORAGE_PATH = releasesDir;

const storage = await import("../server/utils/release-storage.ts");

const realFetch = globalThis.fetch;
/** Asset names whose download is cut off after the first bytes */
let failingAssets: string[] = [];

beforeEach(() => {
  failingAssets = [];
  globalThis.fetch = async (input) => {
    const name = String(input).split("/").pop() ?? "";
    if (!failingAssets.includes(name)) return new Response(`content of ${name}`);

    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode("partial"));
          controller.error(new Error("connection reset"));
        },
      })
    );
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  fs.rmSync(releasesDir, { recursive: true, force: true });
});

function release(tag: string, assets: string[], prerelease = false, publishedAt = "2026-01-01T00:00:00Z") {
  return {
    tag_name: tag,
    prerelease,
    published_at: publishedAt,
    assets: assets.map((name) => ({
      name,
      browser_download_url: `https://example.invalid/${tag}/${name}`,
      size: `content of ${name}`.length,
    })),
  };
}

test("mirrors a release and records its assets", async () => {
  assert.equal(await storage.syncRelease(release("v1.0.0", ["app.deb"])), true);

  const stored = storage.getLatestStableRelease();
  assert.equal(stored?.tag_name, "v1.0.0");
  assert.deepEqual(stored?.assets, [
    {
      name: "app.deb",
      size: "content of app.deb".length,
      downloadUrl: "/api/releases/download/v1.0.0/app.deb",
    },
  ]);
  assert.equal(
    fs.readFileSync(storage.getAssetFilePath("v1.0.0", "app.deb"), "utf-8"),
    "content of app.deb"
  );
});

test("a release without stored assets keeps the mirrored one", async () => {
  await storage.syncRelease(release("v1.0.0", ["app.deb"]));

  failingAssets = ["app.deb"];
  assert.equal(await storage.syncRelease(release("v1.1.0", ["app.deb"])), false);
  assert.equal(await storage.syncRelease(release("v1.2.0", [])), false);

  assert.equal(storage.getLatestStableRelease()?.tag_name, "v1.0.0");
  assert.ok(storage.assetExists("v1.0.0", "app.deb"));
});

test("an interrupted download leaves no file that counts as mirrored", async () => {
  failingAssets = ["app.rpm"];
  const remote = release("v1.0.0", ["app.deb", "app.rpm"]);

  assert.equal(await storage.syncRelease(remote), true);
  // The missing file is still offered, from GitHub
  assert.deepEqual(
    storage.getLatestStableRelease()?.assets.map((a) => a.downloadUrl),
    ["/api/releases/download/v1.0.0/app.deb", "https://example.invalid/v1.0.0/app.rpm"]
  );
  assert.equal(storage.assetExists("v1.0.0", "app.rpm"), false);
  assert.deepEqual(fs.readdirSync(path.join(releasesDir, "v1.0.0")), ["app.deb"]);
  assert.equal(storage.isReleaseMirrored(remote), false);

  // A later sync fetches only what is missing
  failingAssets = [];
  assert.equal(await storage.syncRelease(remote), true);
  assert.equal(storage.isReleaseMirrored(remote), true);
  assert.equal(
    storage.getLatestStableRelease()?.assets[1]?.downloadUrl,
    "/api/releases/download/v1.0.0/app.rpm"
  );
});

test("an asset replaced under the same name is fetched again", async () => {
  await storage.syncRelease(release("v1.0.0", ["app.deb"]));
  const file = storage.getAssetFilePath("v1.0.0", "app.deb");
  fs.writeFileSync(file, "an older build");

  const remote = release("v1.0.0", ["app.deb"]);
  assert.equal(storage.isReleaseMirrored(remote), false);
  await storage.syncRelease(remote);
  assert.equal(fs.readFileSync(file, "utf-8"), "content of app.deb");
});

test("simultaneous syncs of one release store every asset", async () => {
  const remote = release("v1.0.0", ["app.deb", "app.rpm"]);
  assert.deepEqual(
    await Promise.all([storage.syncRelease(remote), storage.syncRelease(remote)]),
    [true, true]
  );
  assert.equal(storage.isReleaseMirrored(remote), true);
  assert.equal(storage.getLatestStableRelease()?.assets.length, 2);
});

test("a late sync of an older release does not replace a newer one", async () => {
  await storage.syncRelease(release("v2.0.0", ["app.deb"], false, "2026-02-01T00:00:00Z"));

  assert.equal(await storage.syncRelease(release("v1.0.0", ["app.deb"])), false);
  assert.equal(storage.getLatestStableRelease()?.tag_name, "v2.0.0");
  assert.ok(storage.assetExists("v2.0.0", "app.deb"));
});

test("a prerelease does not evict the stable release", async () => {
  await storage.syncRelease(release("v1.0.0", ["app.deb"]));

  assert.equal(await storage.syncRelease(release("v2.0.0-rc.1", ["app.deb"], true)), false);
  assert.equal(storage.getLatestStableRelease()?.tag_name, "v1.0.0");

  assert.equal(await storage.syncRelease(release("nightly-20260101", ["app.deb"], true)), true);
  assert.equal(storage.getLatestStableRelease()?.tag_name, "v1.0.0");
  assert.equal(storage.getLatestNightlyRelease()?.tag_name, "nightly-20260101");
});

test("names that would leave the releases directory are refused", async () => {
  assert.equal(await storage.syncRelease(release("../outside", ["app.deb"])), false);
  assert.equal(await storage.syncRelease(release("v1.0.0", ["../../escape.deb"])), false);

  assert.equal(fs.existsSync(path.join(releasesDir, "..", "escape.deb")), false);
  assert.equal(storage.getLatestStableRelease(), null);
});
