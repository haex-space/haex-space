import assert from "node:assert/strict";
import { test } from "node:test";

import { pictureDir, pictureName, pictureProblems } from "../app/lib/diagrams/pictures.ts";
import { connectDiagram } from "../app/docs/3.3/diagrams.ts";
import { checkProblems, committedPictures, diagramVersions, expectedPictures } from "../scripts/diagrams.ts";

const version = "3.3";
const dir = pictureDir(version);

test("the six pictures exist for three flows and two themes", () => {
  const names = Object.keys(expectedPictures(version)).sort();
  assert.deepEqual(names, [
    "flow-blocked-dark.svg",
    "flow-blocked-light.svg",
    "flow-networks-dark.svg",
    "flow-networks-light.svg",
    "flow-same-dark.svg",
    "flow-same-light.svg",
  ]);
  assert.deepEqual(
    names,
    connectDiagram.flows.flatMap((flow) => (["light", "dark"] as const).map((theme) => pictureName(flow.id, theme))).sort()
  );
});

test("the committed pictures are byte for byte what the render function draws (fix: pnpm diagrams:export)", () => {
  const problems = diagramVersions.flatMap((id) =>
    pictureProblems(pictureDir(id), expectedPictures(id), committedPictures(id))
  );
  assert.deepEqual(problems, [], "run `pnpm diagrams:export` and commit the pictures");
});

test("the whole check passes on the committed state", () => {
  assert.deepEqual(diagramVersions.flatMap((id) => checkProblems(id)), []);
});

test("a picture is reported as stale, missing or unexpected, naming the file", () => {
  const expected = { "flow-same-light.svg": "<svg>a</svg>", "flow-same-dark.svg": "<svg>b</svg>" };
  assert.deepEqual(pictureProblems(dir, expected, { ...expected }), []);
  assert.deepEqual(pictureProblems(dir, expected, { ...expected, "flow-same-dark.svg": "<svg>old</svg>" }), [
    `stale: ${dir}/flow-same-dark.svg`,
  ]);
  const { "flow-same-dark.svg": _dropped, ...withoutDark } = expected;
  assert.deepEqual(pictureProblems(dir, expected, withoutDark), [`missing: ${dir}/flow-same-dark.svg`]);
  assert.deepEqual(pictureProblems(dir, expected, { ...expected, "flow-old-light.svg": "<svg/>" }), [
    `unexpected: ${dir}/flow-old-light.svg`,
  ]);
});

test("rendering twice gives the same bytes", () => {
  assert.deepEqual(expectedPictures(version), expectedPictures(version));
});
