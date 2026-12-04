import assert from "node:assert/strict";
import { test } from "node:test";

import { connectDiagram } from "../app/lib/diagrams/connect-flow.ts";
import { SUB_CHARS, connectionStates, renderPicture, renderScene, stepNumbers, wrapText } from "../app/lib/diagrams/render.ts";
import type { SceneTexts } from "../app/lib/diagrams/render.ts";
import { cssColors } from "../app/lib/diagrams/palette.ts";

const texts: SceneTexts = {
  aria: "aria",
  flows: { same: "Same", networks: "Networks", blocked: "Blocked" },
  parts: Object.fromEntries(connectDiagram.parts.map((p) => [p.id, { title: `${p.id} title`, sub: `${p.id} sub` }])),
  connections: Object.fromEntries(connectDiagram.connections.map((c) => [c.id, `${c.id} label`])),
  steps: Object.fromEntries(connectDiagram.steps.map((s) => [s.id, `${s.id} text`])),
};

test("the connection states follow the data model in every flow and step", () => {
  const expected: Record<string, Record<string, string>[]> = {
    same: [
      { announce: "cur", hear: "later", direct: "later", toRelay: "dim", fromRelay: "dim" },
      { announce: "lit", hear: "cur", direct: "later", toRelay: "dim", fromRelay: "dim" },
      { announce: "lit", hear: "lit", direct: "cur", toRelay: "dim", fromRelay: "dim" },
      { announce: "lit", hear: "lit", direct: "cur", toRelay: "dim", fromRelay: "dim" },
    ],
    networks: [
      { announce: "cur", hear: "later", direct: "later", toRelay: "later", fromRelay: "later" },
      { announce: "lit", hear: "cur", direct: "later", toRelay: "later", fromRelay: "later" },
      { announce: "lit", hear: "lit", direct: "later", toRelay: "cur", fromRelay: "cur" },
      { announce: "lit", hear: "lit", direct: "cur", toRelay: "lit", fromRelay: "lit" },
      { announce: "lit", hear: "lit", direct: "cur", toRelay: "lit", fromRelay: "lit" },
    ],
    blocked: [
      { announce: "cur", hear: "later", direct: "dim", toRelay: "later", fromRelay: "later" },
      { announce: "lit", hear: "cur", direct: "dim", toRelay: "later", fromRelay: "later" },
      { announce: "lit", hear: "lit", direct: "dim", toRelay: "cur", fromRelay: "cur" },
      { announce: "lit", hear: "lit", direct: "fail", toRelay: "lit", fromRelay: "lit" },
      { announce: "lit", hear: "lit", direct: "fail", toRelay: "cur", fromRelay: "cur" },
    ],
  };
  for (const [flow, steps] of Object.entries(expected)) {
    steps.forEach((states, index) => {
      assert.deepEqual(connectionStates(connectDiagram, flow, index), states, `${flow} step ${index + 1}`);
    });
  }
});

test("the end state lights every used connection and keeps the failure", () => {
  assert.deepEqual(connectionStates(connectDiagram, "same", "end"), {
    announce: "lit",
    hear: "lit",
    direct: "lit",
    toRelay: "dim",
    fromRelay: "dim",
  });
  assert.equal(connectionStates(connectDiagram, "blocked", "end").direct, "fail");
});

test("a shared connection shows the numbers of both steps", () => {
  assert.deepEqual(stepNumbers(connectDiagram, "blocked", "toRelay"), [3, 5]);
  assert.deepEqual(stepNumbers(connectDiagram, "networks", "direct"), [4, 5]);
  assert.deepEqual(stepNumbers(connectDiagram, "blocked", "direct"), []);
  const svg = renderScene(connectDiagram, "blocked", 4, texts, cssColors);
  assert.match(svg, /data-badge="toRelay"[\s\S]*?>3·5</);
});

test("the failed step draws the cross and no moving connection", () => {
  const svg = renderScene(connectDiagram, "blocked", 3, texts, cssColors);
  assert.match(svg, /data-failure="direct"/);
  assert.match(svg, /data-connection="direct" data-state="fail"/);
  assert.doesNotMatch(svg, /data-state="cur"/);
  assert.doesNotMatch(renderScene(connectDiagram, "blocked", 2, texts, cssColors), /data-failure/);
});

test("the page scene uses the site's variables and has a text alternative", () => {
  const svg = renderScene(connectDiagram, "same", 0, texts, cssColors);
  assert.match(svg, /role="img" aria-label="aria"/);
  assert.match(svg, /var\(--primary\)/);
  assert.doesNotMatch(svg, /#[0-9a-f]{6}/i);
});

test("every text is escaped", () => {
  const hostile: SceneTexts = { ...texts, aria: '"><script>', parts: { ...texts.parts, phone: { title: "<b>&", sub: "'x'" } } };
  const svg = renderScene(connectDiagram, "same", 0, hostile, cssColors);
  assert.doesNotMatch(svg, /<script>|<b>/);
  assert.match(svg, /&lt;b&gt;&amp;/);
  assert.match(svg, /aria-label="&quot;&gt;&lt;script&gt;"/);
});

test("rendering twice gives the same string", () => {
  assert.equal(renderScene(connectDiagram, "networks", 2, texts, cssColors), renderScene(connectDiagram, "networks", 2, texts, cssColors));
  assert.equal(renderPicture(connectDiagram, "blocked", texts, cssColors), renderPicture(connectDiagram, "blocked", texts, cssColors));
});

test("a picture holds the final scene and the numbered step list of its flow", () => {
  const svg = renderPicture(connectDiagram, "networks", texts, cssColors);
  assert.match(svg, /aria-label="Networks\. aria"/);
  for (const id of connectDiagram.flows.find((flow) => flow.id === "networks")!.steps) {
    assert.ok(svg.includes(`${id} text`), `step ${id} is missing`);
  }
  assert.doesNotMatch(svg, /data-state="(cur|later)"/);
  // 306 plus 24 per step: the height of the agreed reference pictures
  assert.match(renderPicture(connectDiagram, "same", texts, cssColors), /viewBox="0 0 950 402"/);
  assert.match(svg, /viewBox="0 0 950 426"/);
});

test("an unknown flow is an error", () => {
  assert.throws(() => renderScene(connectDiagram, "nope", 0, texts, cssColors), /unknown flow "nope"/);
});

test("a subtitle wraps at word boundaries to the width of a card", () => {
  assert.deepEqual(wrapText("one two three", 7), ["one two", "three"]);
  assert.deepEqual(wrapText("short", 33), ["short"]);
  assert.deepEqual(wrapText("", 33), []);
  // A word longer than the line stays whole instead of being cut
  assert.deepEqual(wrapText("a verylongwordhere b", 5), ["a", "verylongwordhere", "b"]);
});

test("a two-line subtitle moves the title up and both lines stay inside the card", () => {
  const long: SceneTexts = { ...texts, parts: { ...texts.parts, nostr: { title: "T", sub: "announcements only, no vault data, no chat" } } };
  const svg = renderScene(connectDiagram, "same", 0, long, cssColors);
  // The card of the Nostr relay starts at y 24 and is 62 high: title at 24 + 24, lines at 24 + 41 and 24 + 54
  assert.match(svg, /y="48"[^>]*font-weight="600"[^>]*>T</);
  assert.match(svg, /y="65"[^>]*>announcements only, no vault</);
  assert.match(svg, /y="78"[^>]*>data, no chat</);
});
