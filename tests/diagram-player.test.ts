import assert from "node:assert/strict";
import { test } from "node:test";

import { connectDiagram as diagram } from "../app/lib/diagrams/connect-flow.ts";
import type { PlayerState } from "../app/lib/diagrams/player.ts";
import {
  DWELL_MS,
  SEGMENT_MS,
  createPlayer,
  frameAt,
  next,
  pause,
  play,
  previous,
  selectFlow,
  selectStep,
  stepDuration,
  tick,
} from "../app/lib/diagrams/player.ts";

const started = () => play(createPlayer(diagram, { reducedMotion: false }));

/** Runs the clock for `ms` in frames of 100 ms, as the browser would in many small ticks. */
const run = (state: PlayerState, ms: number): PlayerState => {
  for (let left = ms; left > 0; left -= 100) state = tick(diagram, state, Math.min(100, left));
  return state;
};

test("a player starts on the first flow and step, playing unless motion is reduced", () => {
  assert.deepEqual(createPlayer(diagram, { reducedMotion: false }), { flow: "same", step: 0, playing: true, elapsed: 0 });
  assert.equal(createPlayer(diagram, { reducedMotion: true }).playing, false);
});

test("a step lasts one segment per connection travelled, twice when data goes both ways, plus the rest", () => {
  // announce (one connection), connectRelay (two), proveDirect (one, both ways), blockedDirect (none)
  assert.equal(stepDuration(diagram, "same", 0), SEGMENT_MS + DWELL_MS);
  assert.equal(stepDuration(diagram, "networks", 2), 2 * SEGMENT_MS + DWELL_MS);
  assert.equal(stepDuration(diagram, "same", 3), 2 * SEGMENT_MS + DWELL_MS);
  assert.equal(stepDuration(diagram, "blocked", 4), 4 * SEGMENT_MS + DWELL_MS);
  assert.equal(stepDuration(diagram, "blocked", 3), DWELL_MS);
});

test("tick moves on to the next step when the duration is reached", () => {
  const state = started();
  const duration = stepDuration(diagram, "same", 0);
  const half = run(state, duration / 2);
  assert.equal(half.step, 0);
  assert.equal(half.elapsed, duration / 2);
  const over = run(half, duration / 2 + 100);
  assert.equal(over.step, 1);
  assert.equal(over.elapsed, 100);
});

test("tick wraps to the first step after the last, while playing", () => {
  let state = selectStep(diagram, started(), 3);
  state = run(state, stepDuration(diagram, "same", 3) + 100);
  assert.equal(state.step, 0);
  assert.equal(state.elapsed, 100);
});

test("a paused player does not move", () => {
  const state = pause(started());
  assert.deepEqual(tick(diagram, state, 5000), state);
});

test("one tick advances at most a second, so a hidden tab does not skip through the flow", () => {
  const state = tick(diagram, started(), 3_600_000);
  assert.equal(state.step, 0);
  assert.equal(state.elapsed, 1000);
});

test("by hand, next at the last step and previous at the first step stay put", () => {
  const first = createPlayer(diagram, { reducedMotion: true });
  assert.equal(previous(diagram, first), first);
  const last = selectStep(diagram, first, 99);
  assert.equal(last.step, 3);
  assert.equal(next(diagram, last), last);
  assert.equal(next(diagram, first).step, 1);
  assert.equal(previous(diagram, next(diagram, first)).step, 0);
});

test("selecting a step or a flow resets the time and keeps the play state", () => {
  const running = tick(diagram, started(), 500);
  const picked = selectStep(diagram, running, 2);
  assert.deepEqual([picked.step, picked.elapsed, picked.playing], [2, 0, true]);
  const other = selectFlow(diagram, picked, "blocked");
  assert.deepEqual([other.flow, other.step, other.elapsed], ["blocked", 0, 0]);
  assert.throws(() => selectFlow(diagram, picked, "nope"), /unknown flow "nope"/);
  assert.equal(selectStep(diagram, picked, -4).step, 0);
});

test("a negative elapsed time never gives a negative segment", () => {
  // The prototype's loop failed when a click set the start after the frame time
  assert.deepEqual(frameAt(diagram, "same", 0, -250), { segment: 0, reverse: false, progress: 0 });
  assert.equal(tick(diagram, { ...started(), elapsed: -500 }, 100).elapsed, 100);
});

test("the marker travels each connection of a step in order", () => {
  // connectRelay: toRelay, then fromRelay
  assert.deepEqual(frameAt(diagram, "networks", 2, SEGMENT_MS / 2), { segment: 0, reverse: false, progress: 0.5 });
  assert.deepEqual(frameAt(diagram, "networks", 2, SEGMENT_MS * 1.25), { segment: 1, reverse: false, progress: 0.25 });
});

test("a step where data goes both ways travels there and back", () => {
  // proveDirect has one connection, both ways: forward, then back
  assert.deepEqual(frameAt(diagram, "same", 3, SEGMENT_MS * 0.5), { segment: 0, reverse: false, progress: 0.5 });
  assert.deepEqual(frameAt(diagram, "same", 3, SEGMENT_MS * 1.5), { segment: 0, reverse: true, progress: 0.5 });
  // stayRelay has two connections, both ways: out over both, then back over both in reverse order
  assert.equal(frameAt(diagram, "blocked", 4, SEGMENT_MS * 2.5)?.segment, 1);
  assert.equal(frameAt(diagram, "blocked", 4, SEGMENT_MS * 3.5)?.segment, 0);
  assert.equal(frameAt(diagram, "blocked", 4, SEGMENT_MS * 3.5)?.reverse, true);
});

test("there is no marker in a failed step or during the rest after the marker arrived", () => {
  assert.equal(frameAt(diagram, "blocked", 3, 0), null);
  assert.equal(frameAt(diagram, "blocked", 3, 700), null);
  assert.equal(frameAt(diagram, "same", 0, SEGMENT_MS), null);
  assert.equal(frameAt(diagram, "same", 0, SEGMENT_MS + DWELL_MS - 1), null);
});
