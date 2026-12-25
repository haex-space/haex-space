import { Octokit } from "@octokit/rest";

/**
 * Client for public data on GitHub. The token only raises the rate limit, so a
 * request GitHub refuses because of the token (expired, revoked) is repeated
 * without it.
 */
export function createPublicGitHubClient(
  token?: string,
  request?: { fetch: typeof fetch }
): Octokit {
  const octokit = new Octokit({ auth: token, request });
  if (!token) return octokit;

  const anonymous = new Octokit({ request });
  octokit.hook.wrap("request", async (send, options) => {
    try {
      return await send(options);
    } catch (error) {
      if (!(error instanceof Error && "status" in error && error.status === 401)) throw error;
      console.error("[GitHub] NUXT_GITHUB_TOKEN was refused, continuing without it");
      // The options carry the hook of this client, which would bring the token back
      return anonymous.request({ ...options, request });
    }
  });
  return octokit;
}
