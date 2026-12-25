import { test } from "node:test";
import assert from "node:assert/strict";
import { createPublicGitHubClient } from "../server/utils/github-client.ts";

const repo = { owner: "o", repo: "r", per_page: 7 };

/** A GitHub that answers every request with `respond` and notes the requests it saw */
function fakeGitHub(respond: (authorization: string | null) => number) {
  const seen: Array<{ url: string; authorization: string | null }> = [];
  const fetch = async (url: string | URL | Request, init?: RequestInit) => {
    const authorization = new Headers(init?.headers).get("authorization");
    seen.push({ url: String(url), authorization });
    return Response.json([], { status: respond(authorization) });
  };
  return { seen, fetch: fetch as typeof globalThis.fetch };
}

test("repeats a request without the token when GitHub refuses the token", async () => {
  const github = fakeGitHub((authorization) => (authorization ? 401 : 200));
  const { data } = await createPublicGitHubClient("expired", github).repos.listReleases(repo);

  assert.deepEqual(data, []);
  assert.deepEqual(github.seen.map((r) => r.authorization), ["token expired", null]);
  assert.equal(github.seen[1]!.url, github.seen[0]!.url);
});

test("uses an accepted token and does not repeat other failures", async () => {
  const accepting = fakeGitHub(() => 200);
  await createPublicGitHubClient("valid", accepting).repos.listReleases(repo);
  assert.deepEqual(accepting.seen.map((r) => r.authorization), ["token valid"]);

  const failing = fakeGitHub(() => 500);
  await assert.rejects(createPublicGitHubClient("valid", failing).repos.listReleases(repo));
  assert.equal(failing.seen.length, 1);
});
