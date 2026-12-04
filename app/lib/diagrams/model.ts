// Types and validation of a connection diagram (specs/001-sync-diagrams/data-model.md).
// No Vue or Nuxt import: Node loads this file directly for the picture command and the tests.

export type Point = [number, number];

export type Part = {
  id: string;
  role: "device" | "relay";
  /** Top-left corner in scene units. */
  at: Point;
};

export type Connection = {
  id: string;
  from: string;
  to: string;
  kind: "presence" | "relay" | "direct";
  /** Vertical offset of the attachment point on a device end. */
  lane: number;
  /** Whether a text `connections.<id>` is drawn on the connection. */
  label: boolean;
};

export type Step = {
  id: string;
  uses: string[];
  /** The marker also travels back: data goes both ways. */
  both: boolean;
  failed: string[];
};

export type Flow = {
  id: string;
  steps: string[];
};

export type Diagram = {
  id: string;
  size: [number, number];
  parts: Part[];
  connections: Connection[];
  steps: Step[];
  flows: Flow[];
};

/** Size of every part in scene units. */
export const PART_WIDTH = 190;
export const PART_HEIGHT = 62;

const duplicates = (kind: string, ids: string[]): string[] => {
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) problems.push(`duplicate ${kind} id "${id}"`);
    seen.add(id);
  }
  return problems;
};

/** One line per broken rule, in the form of contracts/diagram-data.md; an empty list is valid. */
export function validateDiagram(diagram: Diagram): string[] {
  const problems: string[] = [
    ...duplicates("part", diagram.parts.map((part) => part.id)),
    ...duplicates("connection", diagram.connections.map((connection) => connection.id)),
    ...duplicates("step", diagram.steps.map((step) => step.id)),
    ...duplicates("flow", diagram.flows.map((flow) => flow.id)),
  ];

  const partIds = new Set(diagram.parts.map((part) => part.id));
  const connectionIds = new Set(diagram.connections.map((connection) => connection.id));
  const stepIds = new Set(diagram.steps.map((step) => step.id));

  for (const connection of diagram.connections) {
    for (const end of [connection.from, connection.to]) {
      if (!partIds.has(end)) {
        problems.push(`connection "${connection.id}" names unknown part "${end}"`);
      }
    }
  }

  for (const step of diagram.steps) {
    for (const id of [...step.uses, ...step.failed]) {
      if (!connectionIds.has(id)) {
        problems.push(`step "${step.id}" names unknown connection "${id}"`);
      }
    }
    if ((step.uses.length > 0) === (step.failed.length > 0)) {
      problems.push(`step "${step.id}" must have either uses or failed`);
    }
  }

  for (const flow of diagram.flows) {
    if (flow.steps.length === 0) problems.push(`flow "${flow.id}" has no steps`);
    for (const id of flow.steps) {
      if (!stepIds.has(id)) problems.push(`flow "${flow.id}" names unknown step "${id}"`);
    }
  }

  const usedSteps = new Set(diagram.flows.flatMap((flow) => flow.steps));
  for (const step of diagram.steps) {
    if (!usedSteps.has(step.id)) problems.push(`step "${step.id}" is used by no flow`);
  }

  const usedConnections = new Set(diagram.steps.flatMap((step) => [...step.uses, ...step.failed]));
  for (const connection of diagram.connections) {
    if (!usedConnections.has(connection.id)) {
      problems.push(`connection "${connection.id}" is used by no step`);
    }
  }

  const [width, height] = diagram.size;
  for (const part of diagram.parts) {
    const [x, y] = part.at;
    const inside =
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      x >= 0 &&
      y >= 0 &&
      x + PART_WIDTH <= width &&
      y + PART_HEIGHT <= height;
    if (!inside) problems.push(`part "${part.id}" is outside the diagram`);
  }

  return problems;
}
