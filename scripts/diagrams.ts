// The picture command and the check of the connection diagrams (specs/001-sync-diagrams/contracts/export-cli.md).
// It reads files, calls the render function the page uses and writes or compares files; no drawing logic here.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { connectDiagram } from "../app/lib/diagrams/connect-flow.ts";
import { readTokens } from "../app/lib/diagrams/palette.ts";
import { PICTURE_DIR, TEXT_BASE, dataProblems, lookup, pictureProblems, renderPictures } from "../app/lib/diagrams/pictures.ts";
import type { Tree } from "../app/lib/diagrams/pictures.ts";
import type { SceneTexts } from "../app/lib/diagrams/render.ts";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const locales = ["en", "de"];

const readText = (relative: string): string => fs.readFileSync(path.join(root, relative), "utf8");

const translations = (): Record<string, Tree> =>
  Object.fromEntries(
    locales.map((locale) => [locale, JSON.parse(readText(`i18n/locales/${locale}/docs/architecture/sync.json`)) as Tree])
  );

/** The pictures the data, the English texts and the site's tokens describe. */
export function expectedPictures(): Record<string, string> {
  const texts = lookup(translations().en ?? {}, TEXT_BASE) as SceneTexts;
  return renderPictures(connectDiagram, texts, readTokens(readText("node_modules/@haex-space/ui/assets/css/theme.css")));
}

/** The files now in the picture folder, by name. */
export function committedPictures(): Record<string, string> {
  const dir = path.join(root, PICTURE_DIR);
  if (!fs.existsSync(dir)) return {};
  return Object.fromEntries(fs.readdirSync(dir).sort().map((name) => [name, fs.readFileSync(path.join(dir, name), "utf8")]));
}

/** What `check` reports: the data rules, the translations of both locales, then the pictures. */
export function checkProblems(): string[] {
  const data = dataProblems(connectDiagram, translations());
  if (data.length > 0) return data;
  return pictureProblems(expectedPictures(), committedPictures());
}

function exportPictures(): void {
  const expected = expectedPictures();
  const dir = path.join(root, PICTURE_DIR);
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, svg] of Object.entries(expected)) fs.writeFileSync(path.join(dir, name), svg);
  for (const name of Object.keys(committedPictures())) {
    if (expected[name] === undefined) fs.rmSync(path.join(dir, name));
  }
  console.log(`wrote ${Object.keys(expected).length} pictures to ${PICTURE_DIR}`);
}

const command = process.argv[2];
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (command === "export") {
    const problems = dataProblems(connectDiagram, translations());
    if (problems.length > 0) {
      console.error(problems.join("\n"));
      process.exit(1);
    }
    exportPictures();
  } else if (command === "check") {
    const problems = checkProblems();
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
