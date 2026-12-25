import { createPublicGitHubClient } from "../../utils/github-client";

const REPO_OWNER = "haex-space";
const REPO_NAME = "haextension";
const TAG_PREFIX = "haex-pass-browser-v";

/**
 * Latest release of the haex-pass browser extension.
 *
 * haextension is a monorepo that publishes one release per package, so its
 * "latest" release is usually a different package. Cached because every page
 * render would otherwise spend one request of GitHub's hourly API limit.
 */
export default defineCachedEventHandler(
  async () => {
    const octokit = createPublicGitHubClient(useRuntimeConfig().githubToken);

    const { data: releases } = await octokit.repos.listReleases({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      per_page: 100,
    });

    const release = releases.find(
      (r) =>
        !r.draft &&
        !r.prerelease &&
        r.tag_name.startsWith(TAG_PREFIX) &&
        r.assets.length > 0
    );

    if (!release) {
      throw createError({
        statusCode: 404,
        message: "No haex-pass release found",
      });
    }

    return {
      version: release.tag_name.slice(TAG_PREFIX.length),
      assets: release.assets.map((a) => ({
        name: a.name,
        browser_download_url: a.browser_download_url,
        size: a.size,
      })),
    };
  },
  { maxAge: 5 * 60, swr: true }
);
