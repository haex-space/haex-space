import { parseInstallMethods, type InstallMethods } from "../../shared/utils/install-methods.ts";

const ASSET = "install-methods.json";
/** A plain file download, so it does not count against GitHub's API limit */
const GITHUB_URL = `https://github.com/haex-space/haex-vault/releases/latest/download/${ASSET}`;
const CACHE_TTL = 5 * 60 * 1000;
/** The page is rendered while this runs */
const FETCH_TIMEOUT = 5000;

let lastGood: InstallMethods | null = null;
let fetchedAt = 0;

async function fetchFromGitHub(): Promise<string | null> {
  try {
    const response = await fetch(GITHUB_URL, {
      headers: { "User-Agent": "haex-space" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
    });
    if (response.ok) return await response.text();
    console.error(`[install-methods] GitHub answered ${response.status}`);
  } catch (error) {
    console.error("[install-methods] Could not reach GitHub:", error);
  }
  return null;
}

/**
 * The install methods of the latest stable release, from GitHub like the
 * downloads. A missing or unusable file (unknown format version) leaves the
 * last good copy in place; null only when there never was one.
 */
export async function getInstallMethods(): Promise<InstallMethods | null> {
  if (lastGood && Date.now() - fetchedAt < CACHE_TTL) return lastGood;

  const text = await fetchFromGitHub();
  // A failure counts too: with a last good copy, the next visitor does not wait for GitHub again
  fetchedAt = Date.now();

  const methods = text === null ? null : parseInstallMethods(text);
  if (methods) {
    lastGood = methods;
    return methods;
  }

  if (text !== null) console.error("[install-methods] Ignoring an unusable install-methods.json");
  return lastGood;
}
