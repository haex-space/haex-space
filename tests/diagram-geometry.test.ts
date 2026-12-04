import assert from "node:assert/strict";
import { test } from "node:test";

import { connectDiagram } from "../app/lib/diagrams/connect-flow.ts";
import { connectionGeometry } from "../app/lib/diagrams/geometry.ts";
import { PART_HEIGHT, PART_WIDTH } from "../app/lib/diagrams/model.ts";

const part = (id: string) => connectDiagram.parts.find((candidate) => candidate.id === id)!;

test("every connection runs from a side of one part to the opposite side of the other", () => {
  for (const connection of connectDiagram.connections) {
    const geometry = connectionGeometry(connectDiagram, connection);
    const from = part(connection.from);
    const to = part(connection.to);
    const fromSide = geometry.start[0] === from.at[0] || geometry.start[0] === from.at[0] + PART_WIDTH;
    const toSide = geometry.end[0] === to.at[0] || geometry.end[0] === to.at[0] + PART_WIDTH;
    assert.ok(fromSide, `${connection.id} does not start at a side of ${from.id}`);
    assert.ok(toSide, `${connection.id} does not end at a side of ${to.id}`);
    // The line leaves the side that faces the other part
    assert.equal(Math.sign(geometry.end[0] - geometry.start[0]), Math.sign(to.at[0] - from.at[0]));
  }
});

test("every connection stays inside the diagram", () => {
  const [width, height] = connectDiagram.size;
  for (const connection of connectDiagram.connections) {
    const geometry = connectionGeometry(connectDiagram, connection);
    for (const [x, y] of [geometry.start, geometry.end, geometry.badge, geometry.label, geometry.mark]) {
      assert.ok(x >= 0 && x <= width && y >= 0 && y <= height, `${connection.id} leaves the diagram at ${x},${y}`);
    }
  }
});

test("the attachment points are on the parts' vertical extent", () => {
  for (const connection of connectDiagram.connections) {
    const geometry = connectionGeometry(connectDiagram, connection);
    for (const [partId, point] of [
      [connection.from, geometry.start],
      [connection.to, geometry.end],
    ] as const) {
      const at = part(partId).at;
      assert.ok(point[1] >= at[1] && point[1] <= at[1] + PART_HEIGHT, `${connection.id} misses ${partId}`);
    }
  }
});

test("connections that leave one side of a device with different lanes do not share a start point", () => {
  const starts = new Map<string, string>();
  for (const connection of connectDiagram.connections) {
    const device = part(connection.from).role === "device" ? connection.from : undefined;
    if (device === undefined) continue;
    const key = connectionGeometry(connectDiagram, connection).start.join(",");
    const other = starts.get(key);
    assert.equal(other, undefined, `${connection.id} and ${other} start at ${key}`);
    starts.set(key, connection.id);
  }
});

test("a bent connection is a rounded horizontal-vertical-horizontal path", () => {
  const announce = connectDiagram.connections.find((c) => c.id === "announce")!;
  assert.equal(
    connectionGeometry(connectDiagram, announce).path,
    "M214,120L287,120Q297,120 297,110L297,65Q297,55 307,55L380,55"
  );
});

test("a straight connection is one line with its label above and the failure marker on it", () => {
  const direct = connectDiagram.connections.find((c) => c.id === "direct")!;
  const geometry = connectionGeometry(connectDiagram, direct);
  assert.equal(geometry.path, "M736,140L214,140");
  assert.deepEqual(geometry.mark, [475, 140]);
  assert.deepEqual(geometry.label, [475, 119]);
});
