import assert from "node:assert/strict";
import * as fs from "node:fs";
import { test } from "node:test";

import { SUB_CHARS, wrapText } from "../app/lib/diagrams/render.ts";
import { lookup, textKeys, translationProblems } from "../app/lib/diagrams/pictures.ts";
import type { Tree } from "../app/lib/diagrams/pictures.ts";
import type { Diagram } from "../app/lib/diagrams/model.ts";
import { diagramVersions } from "../scripts/diagrams.ts";

const locales = ["en", "de"] as const;

const base = "docs.sync.sections.discovery.connect";

for (const version of diagramVersions) {
  const { connectDiagram } = (await import(`../app/docs/${version}/diagrams.ts`)) as { connectDiagram: Diagram };

  const load = (locale: string): Tree =>
    JSON.parse(fs.readFileSync(new URL(`../app/docs/${version}/texts/${locale}/architecture/sync.json`, import.meta.url), "utf8"));

  const connectKeys = (): string[] => textKeys(connectDiagram);

  test(`${version}: every key of the diagram exists in both locales, non-empty and not the key itself`, () => {
    const problems = locales.flatMap((locale) => translationProblems(connectDiagram, locale, load(locale)));
    assert.deepEqual(problems, []);
  });

  test(`${version}: the German texts differ from the English ones`, () => {
    const en = load("en");
    const de = load("de");
    const same = connectKeys().filter(
      (key) =>
        lookup(en, `${base}.${key}`) === lookup(de, `${base}.${key}`) &&
        // Names that are the same word in both languages
        !["parts.desktop.title", "controls.pause"].includes(key)
    );
    assert.deepEqual(same, []);
  });

  test(`${version}: both locales have the same keys below the connect block`, () => {
    const flatten = (tree: Tree, prefix = ""): string[] =>
      Object.entries(tree).flatMap(([key, value]) =>
        typeof value === "string" ? [`${prefix}${key}`] : flatten(value, `${prefix}${key}.`)
      );
    const block = (locale: string) => lookup(load(locale), base) as Tree;
    assert.deepEqual(flatten(block("de")).sort(), flatten(block("en")).sort());
  });

  test(`${version}: every part subtitle fits a card in at most two lines in both locales`, () => {
    for (const locale of locales) {
      for (const part of connectDiagram.parts) {
        const sub = lookup(load(locale), `${base}.parts.${part.id}.sub`) as string;
        const lines = wrapText(sub, SUB_CHARS);
        assert.ok(lines.length <= 2, `${locale} ${part.id} needs ${lines.length} lines: ${sub}`);
      }
    }
  });

  test(`${version}: the relay cards say what they carry (FR-015)`, () => {
    const en = load("en");
    assert.match(lookup(en, `${base}.parts.nostr.sub`) as string, /no vault data, no chat/);
    assert.match(lookup(en, `${base}.parts.iroh.sub`) as string, /encrypted traffic only/);
    const de = load("de");
    assert.match(lookup(de, `${base}.parts.nostr.sub`) as string, /keine Vault-Daten, kein Chat/);
    assert.match(lookup(de, `${base}.parts.iroh.sub`) as string, /nur verschlüsselten Verkehr/);
  });
}
