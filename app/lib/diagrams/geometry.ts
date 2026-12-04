// Where the connections run and where their badges, labels and failure markers sit
// (specs/001-sync-diagrams/data-model.md, "Derived values"). Pure arithmetic, no I/O.
import { PART_HEIGHT, PART_WIDTH } from "./model.ts";
import type { Connection, Diagram, Part, Point } from "./model.ts";

/** Radius of the rounded corners of a connection. */
const CORNER = 10;
/** Distance of a badge from the start of a connection with a bend, along its first run. */
const BADGE_OFFSET = 24;
/** Distance of a label above a straight connection. */
const LABEL_RISE = 21;

export type ConnectionGeometry = {
  /** SVG path data from the `from` part to the `to` part. */
  path: string;
  start: Point;
  end: Point;
  /** Centre of the badge with the step numbers. */
  badge: Point;
  /** Centre of the label, on the vertical run or above a straight connection. */
  label: Point;
  /** Centre of the failure marker. */
  mark: Point;
};

/** Rounds to two decimals so the output is stable and short. */
export const round = (value: number): number => Math.round(value * 100) / 100;

const part = (diagram: Diagram, id: string): Part => {
  const found = diagram.parts.find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`unknown part "${id}"`);
  return found;
};

/** The attachment point on the facing side of a part; a device end takes the lane offset, a relay end the centre. */
function anchor(own: Part, other: Part, lane: number): Point {
  const towardRight = other.at[0] > own.at[0];
  const x = own.at[0] + (towardRight ? PART_WIDTH : 0);
  const centre = own.at[1] + PART_HEIGHT / 2;
  return [x, own.role === "device" ? centre + lane : centre];
}

export function connectionGeometry(diagram: Diagram, connection: Connection): ConnectionGeometry {
  const from = part(diagram, connection.from);
  const to = part(diagram, connection.to);
  const start = anchor(from, to, connection.lane);
  const end = anchor(to, from, connection.lane);
  const [x1, y1] = start;
  const [x2, y2] = end;
  const direction = Math.sign(x2 - x1);
  const middleX = (x1 + x2) / 2;

  if (y1 === y2) {
    return {
      path: `M${round(x1)},${round(y1)}L${round(x2)},${round(y2)}`,
      start,
      end,
      // A quarter along: at the start it would crowd the badges of the connections that leave the same device
      badge: [round(x1 + (x2 - x1) / 4), y1],
      label: [round(middleX), y1 - LABEL_RISE],
      mark: [round(middleX), y1],
    };
  }

  const down = Math.sign(y2 - y1);
  const path =
    `M${round(x1)},${round(y1)}` +
    `L${round(middleX - direction * CORNER)},${round(y1)}` +
    `Q${round(middleX)},${round(y1)} ${round(middleX)},${round(y1 + down * CORNER)}` +
    `L${round(middleX)},${round(y2 - down * CORNER)}` +
    `Q${round(middleX)},${round(y2)} ${round(middleX + direction * CORNER)},${round(y2)}` +
    `L${round(x2)},${round(y2)}`;
  const middle: Point = [round(middleX), round((y1 + y2) / 2)];
  return {
    path,
    start,
    end,
    badge: [round(x1 + direction * BADGE_OFFSET), y1],
    label: middle,
    mark: middle,
  };
}
