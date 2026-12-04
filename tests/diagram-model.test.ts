import assert from "node:assert/strict";
import { test } from "node:test";

import { connectDiagram } from "../app/lib/diagrams/connect-flow.ts";
import { validateDiagram } from "../app/lib/diagrams/model.ts";
import type { Diagram } from "../app/lib/diagrams/model.ts";

const copy = (): Diagram => structuredClone(connectDiagram);

test("the connect diagram is valid", () => {
  assert.deepEqual(validateDiagram(connectDiagram), []);
});

test("the flows have the steps of the data model", () => {
  const steps = Object.fromEntries(connectDiagram.flows.map((flow) => [flow.id, flow.steps]));
  assert.deepEqual(steps, {
    same: ["announce", "hear", "connectDirect", "proveDirect"],
    networks: ["announce", "hear", "connectRelay", "moveDirect", "proveDirect"],
    blocked: ["announce", "hear", "connectRelay", "blockedDirect", "stayRelay"],
  });
});

test("a duplicate id is reported for each kind", () => {
  const diagram = copy();
  diagram.parts.push({ ...diagram.parts[0] });
  diagram.connections.push({ ...diagram.connections[0] });
  diagram.steps.push({ ...diagram.steps[0] });
  diagram.flows.push({ ...diagram.flows[0] });
  const problems = validateDiagram(diagram);
  for (const kind of ["part", "connection", "step", "flow"]) {
    assert.ok(
      problems.some((line) => line.startsWith(`duplicate ${kind} id "`)),
      `no duplicate ${kind} id in ${JSON.stringify(problems)}`
    );
  }
});

test("a connection with an unknown part is reported", () => {
  const diagram = copy();
  diagram.connections[0].to = "nowhere";
  assert.ok(validateDiagram(diagram).includes('connection "announce" names unknown part "nowhere"'));
});

test("a step with an unknown connection is reported", () => {
  const diagram = copy();
  diagram.steps[0].uses = ["missing"];
  assert.ok(validateDiagram(diagram).includes('step "announce" names unknown connection "missing"'));
});

test("a step with uses and failed, or with neither, is reported", () => {
  const both = copy();
  both.steps[0].failed = ["direct"];
  assert.ok(validateDiagram(both).includes('step "announce" must have either uses or failed'));

  const neither = copy();
  neither.steps[0].uses = [];
  assert.ok(validateDiagram(neither).includes('step "announce" must have either uses or failed'));
});

test("a flow with an unknown step or no steps is reported", () => {
  const unknown = copy();
  unknown.flows[0].steps.push("missing");
  assert.ok(validateDiagram(unknown).includes('flow "same" names unknown step "missing"'));

  const empty = copy();
  empty.flows[0].steps = [];
  assert.ok(validateDiagram(empty).includes('flow "same" has no steps'));
});

test("a step used by no flow and a connection used by no step are reported", () => {
  const diagram = copy();
  diagram.steps.push({ id: "extra", uses: ["announce"], both: false, failed: [] });
  diagram.connections.push({ id: "lonely", from: "phone", to: "nostr", kind: "presence", lane: 0, label: false });
  const problems = validateDiagram(diagram);
  assert.ok(problems.includes('step "extra" is used by no flow'));
  assert.ok(problems.includes('connection "lonely" is used by no step'));
});

test("a part outside the diagram is reported", () => {
  const outside = copy();
  outside.parts[0].at = [900, 0];
  assert.ok(validateDiagram(outside).includes('part "phone" is outside the diagram'));

  const notFinite = copy();
  notFinite.parts[1].at = [Number.NaN, 0];
  assert.ok(validateDiagram(notFinite).includes('part "nostr" is outside the diagram'));
});
