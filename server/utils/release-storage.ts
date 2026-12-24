import * as fs from "node:fs";
import * as path from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

const RELEASES_DIR = process.env.RELEASES_STORAGE_PATH || "/data/releases";

export interface StoredAsset {
  name: string;
  size: number;
  downloadUrl: string;
}

export interface StoredRelease {
  tag_name: string;
  prerelease: boolean;
  published_at: string;
  assets: StoredAsset[];
}

/** A release as GitHub reports it (REST API and `release` webhook payload) */
export interface RemoteRelease {
  tag_name: string;
  prerelease: boolean;
  published_at: string | null;
  assets: Array<{
    name: string;
    browser_download_url: string;
    size: number;
  }>;
}

export function isNightlyTag(tagName: string): boolean {
  return tagName.startsWith("nightly-");
}

/**
 * Tag and asset names become path segments below the releases directory, so
 * anything that could leave it is refused.
 */
function isSafePathSegment(name: string): boolean {
  return name !== "" && name !== "." && name !== ".." && !/[/\\]/.test(name);
}

/**
 * Ensures the releases directory exists
 */
export function ensureReleasesDir(): void {
  if (!fs.existsSync(RELEASES_DIR)) {
    fs.mkdirSync(RELEASES_DIR, { recursive: true });
  }
}

/**
 * Gets the path for a specific release version
 */
export function getReleasePath(tagName: string): string {
  return path.join(RELEASES_DIR, tagName);
}

/**
 * Gets the path for the releases metadata file
 */
export function getMetadataPath(): string {
  return path.join(RELEASES_DIR, "releases.json");
}

/**
 * Downloads a file from a URL and saves it locally
 */
export async function downloadAsset(
  url: string,
  destPath: string
): Promise<number> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/octet-stream",
      "User-Agent": "haex-space-release-sync",
    },
  });

  if (!response.ok || !response.body) {
    throw new Error(
      `Failed to download ${url}: ${response.status} ${response.statusText}`
    );
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  // An interrupted download must never sit under the final name: the file
  // would count as mirrored and be served as a complete asset.
  const partPath = `${destPath}.part`;
  try {
    await pipeline(
      Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>),
      fs.createWriteStream(partPath)
    );
    fs.renameSync(partPath, destPath);
  } catch (error) {
    fs.rmSync(partPath, { force: true });
    throw error;
  }

  return fs.statSync(destPath).size;
}

/**
 * Saves release metadata to the JSON file
 */
export function saveReleaseMetadata(releases: StoredRelease[]): void {
  ensureReleasesDir();
  fs.writeFileSync(getMetadataPath(), JSON.stringify(releases, null, 2));
}

/**
 * Loads release metadata from the JSON file
 */
export function loadReleaseMetadata(): StoredRelease[] {
  const metaPath = getMetadataPath();
  if (!fs.existsSync(metaPath)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(metaPath, "utf-8"));
  } catch {
    return [];
  }
}

/**
 * Adds or updates a release in the metadata
 * Only keeps the latest stable and latest nightly release
 */
export function upsertRelease(release: StoredRelease): void {
  const releases = loadReleaseMetadata();
  const isNightly = isNightlyTag(release.tag_name);

  // Find and remove old release of same type
  const oldReleaseIndex = releases.findIndex(
    (r) => isNightlyTag(r.tag_name) === isNightly
  );

  // Delete old release files if exists
  if (oldReleaseIndex >= 0) {
    const oldRelease = releases[oldReleaseIndex]!;
    if (oldRelease.tag_name !== release.tag_name) {
      const oldPath = getReleasePath(oldRelease.tag_name);
      if (fs.existsSync(oldPath)) {
        fs.rmSync(oldPath, { recursive: true, force: true });
        console.log(`[Storage] Deleted old release: ${oldRelease.tag_name}`);
      }
    }
    releases.splice(oldReleaseIndex, 1);
  }

  // Add new release
  releases.unshift(release);

  saveReleaseMetadata(releases);
}

/**
 * Gets the latest stable release
 */
export function getLatestStableRelease(): StoredRelease | null {
  const releases = loadReleaseMetadata();
  return (
    releases.find((r) => !r.prerelease && !isNightlyTag(r.tag_name)) || null
  );
}

/**
 * Gets the latest nightly release
 */
export function getLatestNightlyRelease(): StoredRelease | null {
  const releases = loadReleaseMetadata();
  return releases.find((r) => isNightlyTag(r.tag_name)) || null;
}

/**
 * Gets the file path for a specific asset
 */
export function getAssetFilePath(tagName: string, assetName: string): string {
  return path.join(getReleasePath(tagName), assetName);
}

/**
 * Checks if an asset exists locally
 */
export function assetExists(tagName: string, assetName: string): boolean {
  return fs.existsSync(getAssetFilePath(tagName, assetName));
}

/**
 * Whether an asset is stored locally with the size GitHub reports. A release
 * job that runs again replaces assets under the same name.
 */
function isAssetMirrored(
  tagName: string,
  asset: RemoteRelease["assets"][number]
): boolean {
  return (
    assetExists(tagName, asset.name) &&
    fs.statSync(getAssetFilePath(tagName, asset.name)).size === asset.size
  );
}

/**
 * Whether every asset of a remote release is mirrored locally
 */
export function isReleaseMirrored(release: RemoteRelease): boolean {
  return release.assets.every((a) => isAssetMirrored(release.tag_name, a));
}

/** Whether a newer release of the same channel is already mirrored */
function isSuperseded(release: RemoteRelease): boolean {
  const current = isNightlyTag(release.tag_name)
    ? getLatestNightlyRelease()
    : getLatestStableRelease();
  return (
    current !== null &&
    release.published_at !== null &&
    current.tag_name !== release.tag_name &&
    Date.parse(current.published_at) > Date.parse(release.published_at)
  );
}

let syncQueue: Promise<unknown> = Promise.resolve();

/**
 * Mirrors a release's assets locally and records it as the latest release of
 * its channel. An asset that cannot be stored keeps its GitHub URL until a
 * later sync fetches it. Returns false, leaving the previously mirrored release
 * in place, when the release has no channel here, is older than the mirrored
 * one, or none of its assets could be stored.
 *
 * Syncs run one after the other: the webhook and the manual endpoint can be
 * called at the same time and would write the same files.
 */
export function syncRelease(release: RemoteRelease): Promise<boolean> {
  const sync = syncQueue.then(() => mirrorRelease(release));
  syncQueue = sync.catch(() => undefined);
  return sync;
}

async function mirrorRelease(release: RemoteRelease): Promise<boolean> {
  const tag = release.tag_name;

  // Only two slots exist: latest stable and latest nightly. A prerelease that
  // is not a nightly would otherwise evict the stable release.
  if (release.prerelease && !isNightlyTag(tag)) {
    console.log(`[Releases] Skipping prerelease ${tag}`);
    return false;
  }
  if (!isSafePathSegment(tag)) {
    console.error(`[Releases] Refusing release with unsafe tag name: ${tag}`);
    return false;
  }

  if (isSuperseded(release)) {
    console.log(`[Releases] Skipping ${tag}, a newer release is mirrored`);
    return false;
  }

  console.log(`[Releases] Syncing release: ${tag}`);
  const assets: StoredAsset[] = [];
  let storedCount = 0;

  for (const asset of release.assets) {
    if (!isSafePathSegment(asset.name)) {
      console.error(`[Releases] Skipping asset with unsafe name: ${asset.name}`);
      continue;
    }

    let size = asset.size;
    if (!isAssetMirrored(tag, asset)) {
      try {
        console.log(`[Releases] Downloading: ${asset.name}`);
        size = await downloadAsset(
          asset.browser_download_url,
          getAssetFilePath(tag, asset.name)
        );
      } catch (error) {
        console.error(`[Releases] Failed to download ${asset.name}:`, error);
        assets.push({
          name: asset.name,
          size,
          downloadUrl: asset.browser_download_url,
        });
        continue;
      }
    }

    storedCount++;
    assets.push({
      name: asset.name,
      size,
      downloadUrl: `/api/releases/download/${tag}/${asset.name}`,
    });
  }

  if (storedCount === 0) {
    console.error(`[Releases] No assets stored for ${tag}`);
    return false;
  }

  upsertRelease({
    tag_name: tag,
    prerelease: release.prerelease,
    published_at: release.published_at || new Date().toISOString(),
    assets,
  });
  return true;
}
