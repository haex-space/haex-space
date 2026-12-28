import * as fs from "node:fs";
import * as path from "node:path";
import { parseInstallMethods, type InstallMethods } from "../../shared/utils/install-methods.ts";
import {
  ensureReleasesDir,
  getAssetFilePath,
  getLatestStableRelease,
  getMetadataPath,
} from "./release-storage.ts";

const ASSET = "install-methods.json";
/** A plain file download, so it does not count against GitHub's API limit */
const GITHUB_URL = `https://github.com/haex-space/haex-vault/releases/latest/download/${ASSET}`;
const CACHE_TTL = 5 * 60 * 1000;

let lastGood: InstallMethods | null = null;
let fetchedAt = 0;

/** Next to the metadata, so it survives the removal of old release folders */
function lastGoodPath(): string {
  return path.join(path.dirname(getMetadataPath()), ASSET);
}

function readText(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

function keep(methods: InstallMethods): InstallMethods {
  lastGood = methods;
  try {
    ensureReleasesDir();
    fs.writeFileSync(lastGoodPath(), JSON.stringify(methods));
  } catch (error) {
    console.warn("[install-methods] Could not store the last good copy:", error);
  }
  return methods;
}

/** The file of the mirrored latest stable release, or null without one */
function readMirrored(): string | null {
  const release = getLatestStableRelease();
  if (!release?.assets.some((a) => a.name === ASSET)) return null;
  return readText(getAssetFilePath(release.tag_name, ASSET));
}

async function fetchFromGitHub(): Promise<string | null> {
  try {
    const response = await fetch(GITHUB_URL, { headers: { "User-Agent": "haex-space" } });
    if (response.ok) return await response.text();
    console.error(`[install-methods] GitHub answered ${response.status}`);
  } catch (error) {
    console.error("[install-methods] Could not reach GitHub:", error);
  }
  return null;
}

/**
 * The install methods of the latest stable release: from the mirror, else from
 * GitHub. A missing or unusable file (unknown format version) leaves the last
 * good copy in place; null only when there never was one.
 */
export async function getInstallMethods(): Promise<InstallMethods | null> {
  let text = readMirrored();
  if (text === null) {
    if (lastGood && Date.now() - fetchedAt < CACHE_TTL) return lastGood;
    text = await fetchFromGitHub();
    if (text !== null) fetchedAt = Date.now();
  }

  const methods = text === null ? null : parseInstallMethods(text);
  if (methods) return keep(methods);

  if (text !== null) console.error("[install-methods] Ignoring an unusable install-methods.json");
  return lastGood ?? parseInstallMethods(readText(lastGoodPath()) ?? "");
}
