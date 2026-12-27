// The picture command and the check of the connection diagrams (specs/001-sync-diagrams/contracts/export-cli.md).
// It reads files, calls the render function the page uses and writes or compares files; no drawing logic here.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { docsVersions } from "../app/docs/versions.ts";
import type { Diagram } from "../app/lib/diagrams/model.ts";
import { readTokens } from "../app/lib/diagrams/palette.ts";
import { TEXT_BASE, dataProblems, lookup, pictureDir, pictureProblems, renderPictures } from "../app/lib/diagrams/pictures.ts";
import type { Tree } from "../app/lib/diagrams/pictures.ts";
import type { SceneTexts } from "../app/lib/diagrams/render.ts";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "de"];

const readText = (relative: string): string => fs.readFileSync(path.join(root, relative), "utf8");

/** The versions of the documentation that have step diagrams, each with its own data. */
const diagramFile = (version: string): string => path.join(root, "app/docs", version, "diagrams.ts");
export const diagramVersions = docsVersions.map(({ id }) => id).filter((id) => fs.existsSync(diagramFile(id)));

const connectDiagrams: Record<string, Diagram> = Object.fromEntries(
  await Promise.all(
    diagramVersions.map(async (version) => {
      const module = (await import(pathToFileURL(diagramFile(version)).href)) as { connectDiagram: Diagram };
      return [version, module.connectDiagram] as const;
    })
  )
);

const translations = (version: string): Record<string, Tree> =>
  Object.fromEntries(
    locales.map((locale) => [locale, JSON.parse(readText(`app/docs/${version}/texts/${locale}/architecture/sync.json`)) as Tree])
  );

/** The pictures the data, the English texts and the site's tokens describe. */
export function expectedPictures(version: string): Record<string, string> {
  const texts = lookup(translations(version).en ?? {}, TEXT_BASE) as SceneTexts;
  return renderPictures(connectDiagrams[version]!, texts, readTokens(readText("node_modules/@haex-space/ui/assets/css/theme.css")));
}

/** The files now in the picture folder, by name. */
export function committedPictures(version: string): Record<string, string> {
  const dir = path.join(root, pictureDir(version));
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir).sort().map((name) => [name, fs.readFileSync(path.join(dir, name), "utf8")]));
}

/** What `check` reports: the data rules, the translations of both locales, then the pictures. */
export function checkProblems(version: string): string[] {
  const data = dataProblems(connectDiagrams[version]!, translations(version)).map((line) => `${version}: ${line}`);
  if (data.length > 0) return data;
  return pictureProblems(pictureDir(version), expectedPictures(version), committedPictures(version));
}

function exportPictures(version: string): void {
  const expected = expectedPictures(version);
  const dir = path.join(root, pictureDir(version));
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, svg] of Object.entries(expected)) fs.writeFileSync(path.join(dir, name), svg);
  for (const name of Object.keys(committedPictures(version))) {
    if (expected[name] === undefined) fs.rmSync(path.join(dir, name));
  }
  console.log(`wrote ${Object.keys(expected).length} pictures to ${pictureDir(version)}`);
}

const command = process.argv[2];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (command === "export") {
    const problems = diagramVersions.flatMap((version) =>
      dataProblems(connectDiagrams[version]!, translations(version)).map((line) => `${version}: ${line}`)
    );
    if (problems.length > 0) {
      console.error(problems.join("\n"));
      process.exit(1);
    }
    diagramVersions.forEach(exportPictures);
  } else if (command === "check") {
    const problems = diagramVersions.flatMap(checkProblems);
    if (problems.length > 0) {
      console.error(problems.join("\n"));
      if (problems.some((line) => /^(stale|missing|unexpected):/.test(line))) {
        console.error("fix: pnpm diagrams:export");
      }
      process.exit(1);
    }
    console.log("diagrams: data, translations and pictures agree");
  } else {
    console.error("usage: node scripts/diagrams.ts export | check");
    process.exit(1);
  }
}
