// The versions of the documentation (specs/004-versioned-docs/data-model.md). This file decides alone which
// version is the current one; no imports, so the build, the page and the tests can all use it.

export interface DocsVersion {
  /** The minor release line of haex-vault; also the name of the folder next to this file. */
  id: string;
  /** The version of `@haex-space/vault-sdk` this documentation describes. */
  sdk: string;
}

export type DocsVersionState = "unreleased" | "current" | "outdated";

/** Newest first: what stands before the current version is unreleased, what stands after it is outdated. */
export const docsVersions: DocsVersion[] = [
  { id: "3.3", sdk: "6.6" },
  { id: "3.2", sdk: "6.6" },
  { id: "2", sdk: "3.7" },
];

/** The version shown under /docs. Change it when the release is available to users. */
export const currentVersion = "3.2";

export function docsVersionState(id: string, versions = docsVersions, current = currentVersion): DocsVersionState {
  if (id === current) return "current";
  const position = (version: string) => versions.findIndex((candidate) => candidate.id === version);
  return position(id) < position(current) ? "unreleased" : "outdated";
}

/** Where the pages of a version start. The current version is also under /docs, its permanent address is this one. */
export const versionBase = (id: string): string => `/docs/${id}`;

/** Where the switcher and the notice lead: the current version is read under the address without a version. */
export const readingBase = (id: string, current = currentVersion): string => (id === current ? "/docs" : versionBase(id));

/** Puts a documentation link, written as `/docs/…`, below the base of the version that is being read. */
export const docsLink = (to: string, base: string): string => to.replace(/^\/docs(?=\/|#|$)/, base);

/** The key below which the texts of a version sit; a dot would separate two keys. */
export const docsTextKey = (id: string): string => `docsContent.v${id.replaceAll(".", "_")}`;
