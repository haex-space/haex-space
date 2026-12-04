// The one function that draws the diagram, for the page and for the still pictures
// (specs/001-sync-diagrams/research.md R1). It returns SVG strings from the data, the texts and a colour set,
// so it runs in the browser, in the server render and in Node alike. Every text is escaped.
import { connectionGeometry, round } from "./geometry.ts";
import type { Colors } from "./palette.ts";
import { PART_HEIGHT, PART_WIDTH } from "./model.ts";
import type { Connection, Diagram, Flow } from "./model.ts";

/** The texts of one diagram: the shape of `docs.sync.sections.discovery.connect` in the translation files. */
export type SceneTexts = {
  aria: string;
  flows: Record<string, string>;
  parts: Record<string, { title: string; sub: string }>;
  connections: Record<string, string>;
  steps: Record<string, string>;
};

/** How a connection looks at the shown step (data-model.md, "Scene state"). */
export type ConnectionState = "dim" | "later" | "lit" | "cur" | "fail";

/** `end` shows the flow after its last step: every used connection lit, the failure marker where there is one. */
export type At = number | "end";

const FONT = "system-ui,-apple-system,'Segoe UI',sans-serif";
const BADGE = 18;
/** Characters of a part subtitle that fit one line of a card at 11 px. */
export const SUB_CHARS = 33;

const escapeXml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Greedy word wrap by an estimated character count; Node has no font metrics. */
export function wrapText(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line !== "" && line.length + 1 + word.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line === "" ? word : `${line} ${word}`;
    }
  }
  return line === "" ? lines : [...lines, line];
}

const flowOf = (diagram: Diagram, flowId: string): Flow => {
  const flow = diagram.flows.find((candidate) => candidate.id === flowId);
  if (flow === undefined) throw new Error(`unknown flow "${flowId}"`);
  return flow;
};

/** The steps of the flow in order. */
const stepsOf = (diagram: Diagram, flow: Flow) =>
  flow.steps.map((id) => {
    const step = diagram.steps.find((candidate) => candidate.id === id);
    if (step === undefined) throw new Error(`unknown step "${id}"`);
    return step;
  });

/** The state of every connection of the diagram in the flow at the step `at`. */
export function connectionStates(diagram: Diagram, flowId: string, at: At): Record<string, ConnectionState> {
  const steps = stepsOf(diagram, flowOf(diagram, flowId));
  const active = at === "end" ? steps.length : at;
  const states: Record<string, ConnectionState> = {};
  for (const connection of diagram.connections) {
    const used = steps.flatMap((step, index) => (step.uses.includes(connection.id) ? [index] : []));
    const failedAt = steps.findIndex((step) => step.failed.includes(connection.id));
    if (failedAt !== -1 && failedAt <= active) states[connection.id] = "fail";
    else if (used.includes(active)) states[connection.id] = "cur";
    else if (used.some((index) => index < active)) states[connection.id] = "lit";
    else if (used.some((index) => index > active)) states[connection.id] = "later";
    else states[connection.id] = "dim";
  }
  return states;
}

/** The numbers (1 based) of the steps of the flow that travel a connection. */
export function stepNumbers(diagram: Diagram, flowId: string, connectionId: string): number[] {
  return stepsOf(diagram, flowOf(diagram, flowId)).flatMap((step, index) =>
    step.uses.includes(connectionId) ? [index + 1] : []
  );
}

const lineStyle = (connection: Connection, state: ConnectionState, colors: Colors): string => {
  const width = { presence: 1.5, relay: 2, direct: 3 }[connection.kind];
  const dash = connection.kind === "presence" ? "5 5" : "";
  const parts: Record<ConnectionState, string> = {
    dim: `stroke:${colors.mutedForeground};stroke-width:${width};opacity:0.3`,
    later: `stroke:${colors.primary};stroke-width:${width};opacity:0.5`,
    lit: `stroke:${colors.primary};stroke-width:${width};opacity:1`,
    cur: `stroke:${colors.primary};stroke-width:${width + 1};opacity:1`,
    fail: `stroke:${colors.destructive};stroke-width:2;opacity:1`,
  };
  const dashed = state === "fail" ? "6 5" : dash;
  return parts[state] + (dashed === "" ? "" : `;stroke-dasharray:${dashed}`);
};

const stateOf = (states: Record<string, ConnectionState>, id: string): ConnectionState => states[id] ?? "dim";

const geometryOf = <T>(geometries: Map<string, T>, id: string): T => {
  const found = geometries.get(id);
  if (found === undefined) throw new Error(`unknown connection "${id}"`);
  return found;
};

/** A pill with a text, centred on `at`; the width is estimated because Node has no font metrics. */
const pill = (
  centre: [number, number],
  text: string,
  width: number,
  style: { fill: string; stroke: string; strokeWidth: number },
  textStyle: { fill: string; size: number; weight?: number },
  attributes = ""
): string => {
  const [cx, cy] = centre;
  const weight = textStyle.weight === undefined ? "" : ` font-weight="${textStyle.weight}"`;
  return (
    `<g${attributes}>` +
    `<rect x="${round(cx - width / 2)}" y="${round(cy - BADGE / 2)}" width="${round(width)}" height="${BADGE}" rx="${BADGE / 2}" ` +
    `style="fill:${style.fill};stroke:${style.stroke};stroke-width:${style.strokeWidth}"/>` +
    `<text x="${round(cx)}" y="${round(cy + 4)}" text-anchor="middle" font-size="${textStyle.size}"${weight} ` +
    `style="fill:${textStyle.fill}">${escapeXml(text)}</text></g>`
  );
};

/** The scene elements of one flow at one step, without the surrounding `<svg>`. */
function sceneBody(diagram: Diagram, flowId: string, at: At, texts: SceneTexts, colors: Colors): string {
  const states = connectionStates(diagram, flowId, at);
  const out: string[] = [];
  const geometries = new Map(diagram.connections.map((c) => [c.id, connectionGeometry(diagram, c)]));
  const text = (map: Record<string, string>, id: string): string => map[id] ?? `[${id}]`;

  for (const connection of diagram.connections) {
    const state = stateOf(states, connection.id);
    const geometry = geometryOf(geometries, connection.id);
    out.push(
      `<path data-connection="${connection.id}" data-state="${state}" d="${geometry.path}" fill="none" ` +
        `style="${lineStyle(connection, state, colors)}"/>`
    );
  }

  for (const part of diagram.parts) {
    const [x, y] = part.at;
    const title = texts.parts[part.id] ?? { title: `[${part.id}]`, sub: "" };
    const outline = part.role === "device" ? `stroke:${colors.primary};stroke-width:2` : `stroke:${colors.border};stroke-width:1.5`;
    // The subtitle wraps to the card; with a second line the title and the first line move up
    const lines = wrapText(title.sub, SUB_CHARS);
    const extra = Math.max(0, lines.length - 1);
    const subs = lines
      .map(
        (line, index) =>
          `<text x="${x + PART_WIDTH / 2}" y="${y + 46 - extra * 5 + index * 13}" text-anchor="middle" font-size="11" style="fill:${colors.mutedForeground}">${escapeXml(line)}</text>`
      )
      .join("");
    out.push(
      `<g data-part="${part.id}"><rect x="${x}" y="${y}" width="${PART_WIDTH}" height="${PART_HEIGHT}" rx="12" style="fill:${colors.card};${outline}"/>` +
        `<text x="${x + PART_WIDTH / 2}" y="${y + 27 - extra * 3}" text-anchor="middle" font-size="15" font-weight="600" style="fill:${colors.foreground}">${escapeXml(title.title)}</text>` +
        subs +
        `</g>`
    );
  }

  for (const connection of diagram.connections) {
    if (!connection.label) continue;
    const label = text(texts.connections, connection.id);
    const [cx, cy] = geometryOf(geometries, connection.id).label;
    const dimmed = stateOf(states, connection.id) === "dim" ? ' opacity="0.35"' : "";
    out.push(
      pill(
        [cx, cy],
        label,
        20 + 6.2 * label.length,
        { fill: colors.card, stroke: colors.border, strokeWidth: 1 },
        { fill: colors.mutedForeground, size: 11 },
        ` data-label="${connection.id}"${dimmed}`
      )
    );
  }

  for (const connection of diagram.connections) {
    const numbers = stepNumbers(diagram, flowId, connection.id);
    if (numbers.length === 0) continue;
    const numberText = numbers.join("·");
    // A card fill with a primary outline: the number is foreground on card in both themes (contrast, FR-008)
    out.push(
      pill(
        geometryOf(geometries, connection.id).badge,
        numberText,
        numbers.length === 1 ? BADGE : 12 + 5.7 * numberText.length,
        { fill: colors.card, stroke: colors.primary, strokeWidth: 2 },
        { fill: colors.foreground, size: 11, weight: 700 },
        ` data-badge="${connection.id}"`
      )
    );
  }

  for (const connection of diagram.connections) {
    if (stateOf(states, connection.id) !== "fail") continue;
    const [cx, cy] = geometryOf(geometries, connection.id).mark;
    out.push(
      `<g data-failure="${connection.id}"><circle cx="${cx}" cy="${cy}" r="10" style="fill:${colors.card};stroke:${colors.destructive};stroke-width:2"/>` +
        `<path d="M${round(cx - 4)},${round(cy - 4)}L${round(cx + 4)},${round(cy + 4)}M${round(cx + 4)},${round(cy - 4)}L${round(cx - 4)},${round(cy + 4)}" ` +
        `style="stroke:${colors.destructive};stroke-width:2;stroke-linecap:round"/></g>`
    );
  }

  return out.join("");
}

/** The scene of one flow at one step as an inline SVG for the page: no background, sized by its box. */
export function renderScene(diagram: Diagram, flowId: string, at: At, texts: SceneTexts, colors: Colors): string {
  const [width, height] = diagram.size;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="${FONT}" role="img" ` +
    `aria-label="${escapeXml(texts.aria)}">${sceneBody(diagram, flowId, at, texts, colors)}</svg>`
  );
}

const MARGIN = 24;
const STEP_ROW = 24;

/**
 * A still picture of one flow: the scene after its last step, a divider and the numbered step list below.
 * Deterministic: no timestamps, no random ids, a stable element order.
 */
export function renderPicture(diagram: Diagram, flowId: string, texts: SceneTexts, colors: Colors): string {
  const flow = flowOf(diagram, flowId);
  const [width, sceneHeight] = diagram.size;
  const dividerY = sceneHeight + 6;
  const listTop = dividerY + 7;
  const height = listTop + flow.steps.length * STEP_ROW + 13;

  const rows = flow.steps
    .map((stepId, index) => {
      const top = listTop + index * STEP_ROW;
      return (
        pill([MARGIN + BADGE / 2, top + BADGE / 2], String(index + 1), BADGE, { fill: colors.card, stroke: colors.primary, strokeWidth: 2 }, { fill: colors.foreground, size: 11, weight: 700 }) +
        `<text x="${MARGIN + BADGE + 10}" y="${top + 13}" font-size="12.5" style="fill:${colors.foreground}">${escapeXml((texts.steps[stepId] ?? `[${stepId}]`))}</text>`
      );
    })
    .join("");

  const label = `${texts.flows[flowId]}. ${texts.aria}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" ` +
    `font-family="${FONT}" role="img" aria-label="${escapeXml(label)}">` +
    `<rect width="100%" height="100%" rx="14" style="fill:${colors.background}"/>` +
    sceneBody(diagram, flowId, "end", texts, colors) +
    `<line x1="${MARGIN}" x2="${width - MARGIN}" y1="${dividerY}" y2="${dividerY}" style="stroke:${colors.border}"/>` +
    rows +
    `</svg>`
  );
}
