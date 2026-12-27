import assert from "node:assert/strict";
import * as fs from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { docsPages, docsRoutes } from "../app/docs/routes.ts";
import {
  currentVersion,
  docsLink,
  docsTextKey,
  docsVersions,
  docsVersionState,
  readingBase,
} from "../app/docs/versions.ts";
import { deepMerge } from "../i18n/deepMerge.ts";

const docsDir = fileURLToPath(new URL("../app/docs/", import.meta.url));
const ids = docsVersions.map(({ id }) => id);

const filesBelow = (dir: string, ending: string): string[] =>
  fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(ending))
    .sort();

const textKeysOf = (version: string, locale: string): Set<string> => {
  const dir = `${docsDir}${version}/texts/${locale}`;
  const keys = new Set<string>();
  const collect = (node: unknown, prefix: string): void => {
    if (typeof node === "object" && node !== null) {
      for (const [key, value] of Object.entries(node)) collect(value, prefix ? `${prefix}.${key}` : key);
    } else {
      assert.ok(typeof node !== "string" || node.trim() !== "", `${version} ${locale}: ${prefix} is empty`);
      keys.add(prefix);
    }
  };
  collect(deepMerge(...filesBelow(dir, ".json").map((file) => JSON.parse(fs.readFileSync(`${dir}/${file}`, "utf8")))), "");
  return keys;
};

/** The pages with their parts and the navigation of a version as text, by a name for the message. */
const sourcesOf = (version: string): [string, string][] => [
  [`${version}/navigation.ts`, fs.readFileSync(`${docsDir}${version}/navigation.ts`, "utf8")],
  ...filesBelow(`${docsDir}${version}`, ".vue").map((file): [string, string] => [
    `${version}/${file}`,
    fs.readFileSync(`${docsDir}${version}/${file}`, "utf8"),
  ]),
];

const matches = (source: string, pattern: RegExp): string[] => [...source.matchAll(pattern)].map((match) => match[1]!);

test("every registered version has a folder and every folder is registered", () => {
  const folders = fs.readdirSync(docsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.deepEqual(folders.map(({ name }) => name).sort(), [...ids].sort());
  assert.ok(ids.includes(currentVersion), `the current version ${currentVersion} is not registered`);
});

test("the state follows from the position in the list", () => {
  const list = ["3", "2", "1"].map((id) => ({ id, sdk: "" }));
  assert.deepEqual(list.map(({ id }) => docsVersionState(id, list, "2")), ["unreleased", "current", "outdated"]);
});

test("a link moves below the base of the version and nothing else does", () => {
  assert.equal(docsLink("/docs", "/docs/2"), "/docs/2");
  assert.equal(docsLink("/docs/sdk/web#top", "/docs/3.3"), "/docs/3.3/sdk/web#top");
  assert.equal(docsLink("/docs/sdk", "/docs"), "/docs/sdk");
  assert.equal(docsLink("/docsx", "/docs/2"), "/docsx");
  assert.equal(readingBase("3.2", "3.2"), "/docs");
  assert.equal(readingBase("3.3", "3.2"), "/docs/3.3");
  assert.equal(docsTextKey("3.3"), "docsContent.v3_3");
});

test("every version has its own addresses and the current one also those without a version", () => {
  const routes = docsRoutes();
  const paths = routes.map((route) => route.path);
  assert.equal(new Set(paths).size, paths.length, "two pages share an address");
  assert.equal(new Set(routes.map((route) => route.name)).size, routes.length, "two pages share a route name");
  for (const { file } of routes) assert.ok(fs.existsSync(file), `${file} does not exist`);
  for (const page of docsPages(currentVersion)) {
    assert.equal(routes.find((route) => route.path === `/docs${page}`)?.meta.docsVersion, currentVersion);
  }
});

for (const version of ids) {
  test(`${version}: the English and the German texts have the same keys`, () => {
    const en = textKeysOf(version, "en");
    const de = textKeysOf(version, "de");
    assert.deepEqual([...en].filter((key) => !de.has(key)), [], "missing in German");
    assert.deepEqual([...de].filter((key) => !en.has(key)), [], "missing in English");
  });

  test(`${version}: every text a page uses exists`, () => {
    const keys = textKeysOf(version, "en");
    const missing = sourcesOf(version).flatMap(([name, source]) => [
      ...matches(source, /["'`](docs\.[\w.-]+)["'`]/g)
        .filter((key) => !keys.has(key))
        .map((key) => `${name}: ${key}`),
      // A key put together at run time: at least its fixed beginning must exist
      ...matches(source, /`(docs\.[\w.-]+)\$\{/g)
        .filter((start) => ![...keys].some((key) => key.startsWith(start)))
        .map((start) => `${name}: ${start}…`),
    ]);
    assert.deepEqual(missing, []);
  });

  test(`${version}: every link leads to a page of the version`, () => {
    const pages = new Set(docsPages(version));
    const broken = sourcesOf(version).flatMap(([name, source]) =>
      matches(source, /["'`]\/docs((?:\/[^"'`#?]*)?)(?:[#?][^"'`]*)?["'`]/g)
        .filter((page) => !pages.has(page))
        .map((page) => `${name}: /docs${page}`)
    );
    assert.deepEqual(broken, []);
  });

  test(`${version}: links stay in the version`, () => {
    // NuxtLinkLocale and plain links would leave the version; DocsLink adds it
    const leaving = sourcesOf(version).flatMap(([name, source]) =>
      matches(source, /<(?:NuxtLinkLocale|NuxtLink|a)\b[^>]*?((?:to|href)="\/docs[^"]*")/g).map((link) => `${name}: ${link}`)
    );
    assert.deepEqual(leaving, []);
  });

  test(`${version}: every code example a page names exists`, () => {
    const dir = `${docsDir}${version}/examples`;
    const examples = new Set(filesBelow(dir, ".md").map((file) => `/${file.replace(/\.md$/, "")}`));
    const topics = fs.readdirSync(dir).join("|");
    const missing = sourcesOf(version).flatMap(([name, source]) =>
      matches(source, new RegExp(`["'](/(?:${topics})/[\\w-]+)["']`, "g"))
        .filter((example) => !examples.has(example))
        .map((example) => `${name}: ${example}`)
    );
    assert.deepEqual(missing, []);
  });

  test(`${version}: no page is named like a version`, () => {
    assert.deepEqual(docsPages(version).filter((page) => ids.includes(page.split("/")[1] ?? "")), []);
  });
}
