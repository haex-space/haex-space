// The clock of the diagram player: which flow and step are shown and where the marker is at a given time.
// Pure functions over plain values, so the logic runs in Node tests without a browser
// (specs/001-sync-diagrams/data-model.md, "Player state", and research R3).
import type { Diagram, Flow, Step } from "./model.ts";

/** Time the marker needs for one connection. */
export const SEGMENT_MS = 1400;
/** Time a step rests after its marker arrived. */
export const DWELL_MS = 1400;
/** The most one tick may advance: a tab that was in the background does not skip through the flow. */
const MAX_TICK_MS = 1000;

export type PlayerState = {
  flow: string;
  step: number;
  playing: boolean;
  /** Milliseconds since the step began, never negative. */
  elapsed: number;
};

/** Where the marker is: on `uses[segment]`, `progress` 0..1 along it, back toward the start when `reverse`. */
export type Frame = {
  segment: number;
  reverse: boolean;
  progress: number;
};

const flowOf = (diagram: Diagram, flowId: string): Flow => {
  const flow = diagram.flows.find((candidate) => candidate.id === flowId);
  if (flow === undefined) throw new Error(`unknown flow "${flowId}"`);
  return flow;
};

const stepOf = (diagram: Diagram, flowId: string, index: number): Step => {
  const id = flowOf(diagram, flowId).steps[index];
  const step = diagram.steps.find((candidate) => candidate.id === id);
  if (step === undefined) throw new Error(`flow "${flowId}" has no step ${index}`);
  return step;
};

/** How many times the marker travels a connection in this step: twice each when data goes both ways. */
const segmentsOf = (step: Step): number => step.uses.length * (step.both ? 2 : 1);

/** A step lasts as long as its marker travels plus the rest after it. */
export function stepDuration(diagram: Diagram, flowId: string, index: number): number {
  return segmentsOf(stepOf(diagram, flowId, index)) * SEGMENT_MS + DWELL_MS;
}

/** The first flow at its first step; paused when the visitor asked for reduced motion. */
export function createPlayer(diagram: Diagram, options: { reducedMotion: boolean }): PlayerState {
  const first = diagram.flows[0];
  if (first === undefined) throw new Error(`diagram "${diagram.id}" has no flows`);
  return { flow: first.id, step: 0, playing: !options.reducedMotion, elapsed: 0 };
}

export function selectFlow(diagram: Diagram, state: PlayerState, flowId: string): PlayerState {
  flowOf(diagram, flowId);
  return { ...state, flow: flowId, step: 0, elapsed: 0 };
}

/** Shows a step at once; an index outside the flow is clamped to its first or last step. */
export function selectStep(diagram: Diagram, state: PlayerState, index: number): PlayerState {
  const last = flowOf(diagram, state.flow).steps.length - 1;
  return { ...state, step: Math.min(last, Math.max(0, Math.trunc(index))), elapsed: 0 };
}

/** The next step; at the last step the state stays as it is (no wrapping by hand). */
export function next(diagram: Diagram, state: PlayerState): PlayerState {
  return state.step >= flowOf(diagram, state.flow).steps.length - 1 ? state : selectStep(diagram, state, state.step + 1);
}

/** The previous step; at the first step the state stays as it is. */
export function previous(diagram: Diagram, state: PlayerState): PlayerState {
  return state.step <= 0 ? state : selectStep(diagram, state, state.step - 1);
}

export const play = (state: PlayerState): PlayerState => ({ ...state, playing: true });

export const pause = (state: PlayerState): PlayerState => ({ ...state, playing: false });

/** Advances a playing player by `deltaMs`, moving on to the next step and wrapping after the last. */
export function tick(diagram: Diagram, state: PlayerState, deltaMs: number): PlayerState {
  if (!state.playing) return state;
  const stepCount = flowOf(diagram, state.flow).steps.length;
  let { step, elapsed } = state;
  elapsed = Math.max(0, elapsed) + Math.min(MAX_TICK_MS, Math.max(0, deltaMs));
  for (;;) {
    const duration = stepDuration(diagram, state.flow, step);
    if (elapsed < duration) break;
    elapsed -= duration;
    step = (step + 1) % stepCount;
  }
  return { ...state, step, elapsed };
}

/** The marker of a step at `elapsed`, or `null` when no marker travels (a failed step, or the rest after it). */
export function frameAt(diagram: Diagram, flowId: string, index: number, elapsed: number): Frame | null {
  const step = stepOf(diagram, flowId, index);
  const time = Math.max(0, elapsed);
  const travelled = Math.floor(time / SEGMENT_MS);
  if (travelled >= segmentsOf(step)) return null;
  const progress = (time - travelled * SEGMENT_MS) / SEGMENT_MS;
  const count = step.uses.length;
  return travelled < count
    ? { segment: travelled, reverse: false, progress }
    : { segment: count - 1 - (travelled - count), reverse: true, progress };
}
