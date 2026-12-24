import { test } from "node:test";
import assert from "node:assert/strict";
import { compareSemver } from "../app/utils/semver.ts";

test("orders versions as semver.org does", () => {
  const ascending = [
    "0.9.10", "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2",
    "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0", "1.0.1", "1.2.0", "1.10.0", "2.0.0",
  ];
  for (let i = 1; i < ascending.length; i++) {
    assert.equal(compareSemver(ascending[i]!, ascending[i - 1]!), 1, `${ascending[i]} > ${ascending[i - 1]}`);
    assert.equal(compareSemver(ascending[i - 1]!, ascending[i]!), -1, `${ascending[i - 1]} < ${ascending[i]}`);
  }
});

test("a leading v and build metadata do not count", () => {
  assert.equal(compareSemver("v1.2.3", "1.2.3"), 0);
  assert.equal(compareSemver("1.2.3+build-5", "1.2.3"), 0);
});
