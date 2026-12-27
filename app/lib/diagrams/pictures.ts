// The pure part of the picture command and its check (specs/001-sync-diagrams/contracts/export-cli.md): which
// pictures exist, what they must contain and which problems a comparison reports. No file access here, so the
// script and the tests run the same code over files they read themselves.
import type { Colors } from "./palette.ts";
import { renderPicture } from "./render.ts";
import type { SceneTexts } from "./render.ts";
import { validateDiagram } from "./model.ts";
import type { Diagram } from "./model.ts";

/** The pictures belong to a version of the documentation, like the data and the texts. */
export const pictureDir = (version: string): string => `public/diagrams/${version}`;
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Where the texts of the diagram sit in a translation file. */
export const TEXT_BASE = "docs.sync.sections.discovery.connect";

export type Tree = { [key: string]: Tree | string };

export const pictureName = (flowId: string, theme: Theme): string => `flow-${flowId}-${theme}.svg`;

/** The pictures the data and the texts describe: file name to SVG, in a stable order. */
export function renderPictures(
  diagram: Diagram,
  texts: SceneTexts,
  tokens: Record<Theme, Colors>
): Record<string, string> {
  const pictures: Record<string, string> = {};
  for (const flow of diagram.flows) {
    for (const theme of THEMES) {
      pictures[pictureName(flow.id, theme)] = renderPicture(diagram, flow.id, texts, tokens[theme]);
    }
  }
  return pictures;
}

/** One line per picture that is missing, differs or has no flow. `committed` holds the files found in `dir`. */
export function pictureProblems(
  dir: string,
  expected: Record<string, string>,
  committed: Record<string, string>
): string[] {
  const problems: string[] = [];
  for (const [name, svg] of Object.entries(expected)) {
    const found = committed[name];
    if (found === undefined) problems.push(`missing: ${dir}/${name}`);
    else if (found !== svg) problems.push(`stale: ${dir}/${name}`);
  }
  for (const name of Object.keys(committed)) {
    if (expected[name] === undefined) problems.push(`unexpected: ${dir}/${name}`);
  }
  return problems;
}

/** The translation keys one diagram needs below `TEXT_BASE`. */
export const textKeys = (diagram: Diagram): string[] => [
  "title",
  "aria",
  "controls.previous",
  "controls.next",
  "controls.play",
  "controls.pause",
  "position",
  ...diagram.flows.map((flow) => `flows.${flow.id}`),
  ...diagram.parts.flatMap((part) => [`parts.${part.id}.title`, `parts.${part.id}.sub`]),
  ...diagram.connections.filter((connection) => connection.label).map((connection) => `connections.${connection.id}`),
  ...diagram.steps.map((step) => `steps.${step.id}`),
];

export const lookup = (tree: Tree, path: string): unknown =>
  path.split(".").reduce<unknown>((node, key) => (typeof node === "object" && node !== null ? (node as Tree)[key] : undefined), tree);

/** One line per key that is absent, empty or still the key itself. */
export function translationProblems(diagram: Diagram, locale: string, tree: Tree): string[] {
  const problems: string[] = [];
  for (const key of textKeys(diagram)) {
    const full = `${TEXT_BASE}.${key}`;
    const value = lookup(tree, full);
    if (typeof value !== "string" || value.trim() === "" || value === full || value === key) {
      problems.push(`i18n ${locale}: missing ${full}`);
    }
  }
  return problems;
}

/** Everything `check` reports about the data and the texts, before any picture is compared. */
export const dataProblems = (diagram: Diagram, trees: Record<string, Tree>): string[] => [
  ...validateDiagram(diagram),
  ...Object.entries(trees).flatMap(([locale, tree]) => translationProblems(diagram, locale, tree)),
];
