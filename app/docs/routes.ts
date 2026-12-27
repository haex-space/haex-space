// The routes of the documentation, made by the build from the folders of the versions
// (specs/004-versioned-docs/contracts/addresses.md). Only nuxt.config.ts and the tests import this file.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { currentVersion, docsVersions, versionBase } from "./versions.ts";

const docsDir = path.dirname(fileURLToPath(import.meta.url));

export interface DocsRoute {
  name: string;
  path: string;
  file: string;
  meta: { docsVersion: string; docsBase: string; docsPage: string; middleware: string[] };
}

/** The pages of a version below its base: "" for the start page, "/sdk/web" for `pages/sdk/web.vue`. */
export function docsPages(version: string): string[] {
  const dir = path.join(docsDir, version, "pages");
  return fs
    .readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".vue"))
    .map((file) => `/${file.replaceAll(path.sep, "/").replace(/\.vue$/, "")}`.replace(/\/index$/, ""))
    .sort();
}

export function docsPageFile(version: string, page: string): string {
  const file = path.join(docsDir, version, "pages", `${page.slice(1)}.vue`);
  return page !== "" && fs.existsSync(file) ? file : path.join(docsDir, version, "pages", page, "index.vue");
}

export function docsRoutes(): DocsRoute[] {
  const routesBelow = (version: string, base: string): DocsRoute[] =>
    docsPages(version).map((page) => ({
      name: `${base}${page}`.slice(1).replaceAll("/", "-"),
      path: `${base}${page}`,
      file: docsPageFile(version, page),
      meta: { docsVersion: version, docsBase: base, docsPage: page, middleware: ["docs"] },
    }));
  return [
    ...routesBelow(currentVersion, "/docs"),
    ...docsVersions.flatMap(({ id }) => routesBelow(id, versionBase(id))),
  ];
}
