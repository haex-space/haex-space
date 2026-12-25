import { createPublicGitHubClient } from "../../utils/github-client";
import {
  syncRelease,
  isReleaseMirrored,
  isNightlyTag,
  getLatestStableRelease,
  getLatestNightlyRelease,
} from "../../utils/release-storage";

const REPO_OWNER = "haex-space";
const REPO_NAME = "haex-vault";

/**
 * Manual sync endpoint to fetch latest releases from GitHub
 * Only syncs the latest stable and latest nightly release
 * Requires RELEASE_SYNC_SECRET header for authentication
 */
export default defineEventHandler(async (event) => {
  const syncSecret = process.env.RELEASE_SYNC_SECRET;

  if (!syncSecret) {
    throw createError({
      statusCode: 500,
      message: "RELEASE_SYNC_SECRET not configured",
    });
  }

  // Verify secret
  const providedSecret = getHeader(event, "x-sync-secret");
  if (providedSecret !== syncSecret) {
    throw createError({
      statusCode: 401,
      message: "Invalid sync secret",
    });
  }

  const octokit = createPublicGitHubClient(useRuntimeConfig().githubToken);
  const existingStable = getLatestStableRelease();
  const existingNightly = getLatestNightlyRelease();

  console.log("[Sync] Starting manual release sync...");

  try {
    const { data: releases } = await octokit.repos.listReleases({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      per_page: 20,
    });

    // Find latest stable and latest nightly. Skip releases with no assets —
    // release-please tags often appear before the build workflow uploads
    // artifacts, and a release with empty assets has nothing to sync.
    const latestStable = releases.find(
      (r) =>
        !r.draft &&
        !r.prerelease &&
        !isNightlyTag(r.tag_name) &&
        r.assets.length > 0
    );
    const latestNightly = releases.find(
      (r) => !r.draft && isNightlyTag(r.tag_name) && r.assets.length > 0
    );

    const syncedReleases: string[] = [];

    // Sync stable release if newer, not mirrored yet, or mirrored incompletely
    if (latestStable) {
      if (
        existingStable?.tag_name !== latestStable.tag_name ||
        !isReleaseMirrored(latestStable)
      ) {
        const synced = await syncRelease(latestStable);
        if (synced) syncedReleases.push(latestStable.tag_name);
      } else {
        console.log(
          `[Sync] Stable ${latestStable.tag_name} already up to date`
        );
      }
    }

    // Sync nightly release if newer, not mirrored yet, or mirrored incompletely
    if (latestNightly) {
      if (
        existingNightly?.tag_name !== latestNightly.tag_name ||
        !isReleaseMirrored(latestNightly)
      ) {
        const synced = await syncRelease(latestNightly);
        if (synced) syncedReleases.push(latestNightly.tag_name);
      } else {
        console.log(
          `[Sync] Nightly ${latestNightly.tag_name} already up to date`
        );
      }
    }

    console.log(`[Sync] Completed. Synced ${syncedReleases.length} releases.`);

    return {
      status: "success",
      synced: syncedReleases,
      stable: getLatestStableRelease()?.tag_name || null,
      nightly: getLatestNightlyRelease()?.tag_name || null,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[Sync] Failed:", message);
    throw createError({
      statusCode: 502,
      message: `Sync failed: ${message}`,
    });
  }
});
