// Loads what belongs to one version: its texts per language, its examples, navigation and diagrams. Each of
// these modules is a chunk of its own, so a page transfers nothing of the versions the reader has not opened.
import type { Component } from "vue";

import type { Diagram } from "~/lib/diagrams/model.ts";

export interface DocsNavigationSection {
  /** Key of a text of the version. */
  title: string;
  items: { title: string; href: string; icon: Component }[];
}

export interface DocsContent {
  navigation: DocsNavigationSection[];
  /** Markdown by path, for example "/sdk/vue-setup". */
  examples: Record<string, string>;
  diagrams: Record<string, Diagram>;
}

const contentLoaders = import.meta.glob<DocsContent>("./*/content.ts", { import: "default" });
const textLoaders = import.meta.glob<Record<string, unknown>>("./*/{en,de}.ts", { import: "default" });

// The same for every visitor, so the server may keep it between requests
const loaded: Record<string, DocsContent> = {};

export async function loadDocsContent(version: string): Promise<void> {
  loaded[version] ??= await contentLoaders[`./${version}/content.ts`]!();
}

export const loadDocsTexts = (version: string, locale: string): Promise<Record<string, unknown>> =>
  textLoaders[`./${version}/${locale}.ts`]!();

/** The content of a version whose page is open; the middleware has loaded it. */
export const docsContent = (version: string): DocsContent => loaded[version]!;

/** Turns the result of a glob over `examples` into markdown by path. */
export const examplesByPath = (files: Record<string, string>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(files).map(([file, markdown]) => [
      file.replace(/^\.\/examples/, "").replace(/\.md$/, ""),
      restoreImportMeta(markdown),
    ])
  );
