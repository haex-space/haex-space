import assert from "node:assert/strict";
import * as fs from "node:fs";
import { test } from "node:test";

import { composite, contrastRatio, cssColors, oklchToHex, readTokens, tokenNames } from "../app/lib/diagrams/palette.ts";

const stylesheet = fs.readFileSync(new URL("../node_modules/@haex-space/ui/assets/css/theme.css", import.meta.url), "utf8");

test("oklch converts to the hex values of the site's palette", () => {
  assert.equal(oklchToHex("oklch(1 0 0)"), "#ffffff");
  assert.equal(oklchToHex("oklch(0 0 0)"), "#000000");
  assert.equal(oklchToHex("oklch(0.7 0.1554 231.88)"), "#00aded");
  assert.equal(oklchToHex("oklch(0.554 0.046 257.417)"), "#62748e");
});

test("a colour with alpha must be composited first", () => {
  assert.throws(() => oklchToHex("oklch(1 0 0 / 10%)"), /alpha/);
});

test("the dark border is composited over the dark background", () => {
  // White at 10 % over #040d12 is a step lighter than the background
  assert.equal(composite("oklch(1 0 0 / 10%)", "#040d12"), "#1d252a");
  assert.equal(composite("oklch(1 0 0 / 100%)", "#040d12"), "#ffffff");
});

test("the contrast ratio follows WCAG 2.1", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.equal(contrastRatio("#ffffff", "#000000"), contrastRatio("#000000", "#ffffff"));
});

test("the real stylesheet gives every colour of the scene in both themes", () => {
  const { light, dark } = readTokens(stylesheet);
  for (const theme of [light, dark]) {
    assert.deepEqual(Object.keys(theme).sort(), Object.keys(tokenNames).sort());
    for (const value of Object.values(theme)) assert.match(value, /^#[0-9a-f]{6}$/);
  }
  assert.equal(light.background, "#ebf1f6");
  assert.equal(dark.background, "#0f181f");
});

test("the page colours are the site's variables", () => {
  assert.equal(cssColors.primary, "var(--primary)");
  assert.equal(cssColors.mutedForeground, "var(--muted-foreground)");
});

test("a missing token is an error that names it and the block", () => {
  const broken = stylesheet.replace(/--destructive:[^;]*;/, "");
  assert.throws(() => readTokens(broken), /token --destructive missing in :root/);
});

test("a stylesheet without a dark block is an error", () => {
  assert.throws(() => readTokens(":root { --primary: oklch(1 0 0); }"), /no \.dark block/);
});

test("every text the scene draws has a contrast of at least 4.5 in both themes (WCAG AA, FR-008)", () => {
  // The pairs the render function draws text with: titles and badge numbers on the card, subtitles and connection
  // labels (muted) on the card, and the step list of the still pictures on the background. A dimmed label of a
  // connection the flow does not use is an inactive element and exempt.
  const pairs = [
    ["foreground", "card"],
    ["mutedForeground", "card"],
    ["foreground", "background"],
  ] as const;
  const { light, dark } = readTokens(stylesheet);
  const failures: string[] = [];
  for (const [block, theme] of [[":root", light], [".dark", dark]] as const) {
    for (const [text, surface] of pairs) {
      const ratio = contrastRatio(theme[text], theme[surface]);
      if (ratio < 4.5) failures.push(`${text} on ${surface} in ${block}: ${ratio.toFixed(2)}:1, needs 4.5:1`);
    }
  }
  assert.deepEqual(failures, []);
});
