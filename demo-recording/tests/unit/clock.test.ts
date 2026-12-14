import assert from "node:assert/strict";
import { test } from "node:test";
import { frameAtSec, secAtFrame, secondsPerFrame, segmentFrames, speedAt, toSegments } from "../../src/clock";
import { FPS } from "../../src/model";

const ramp = { from: 2, to: 8, speed: 4 };

test("a scene without ramps plays one source frame per frame", () => {
  const secs = secondsPerFrame(1, 3, []);
  assert.equal(secs.length, 2 * FPS);
  assert.equal(secs[0], 1);
  assert.ok(Math.abs(secs.at(-1)! - (3 - 1 / FPS)) < 1e-9);
});

test("a ramp shortens the scene by its speed and keeps time moving forward", () => {
  const secs = secondsPerFrame(0, 10, [ramp]);
  for (let index = 1; index < secs.length; index += 1) assert.ok(secs[index]! > secs[index - 1]!, `time stalls at frame ${index}`);
  assert.equal(secs[0], 0);
  assert.ok(secs.at(-1)! < 10 && secs.at(-1)! > 10 - 1.5 / FPS);
  const steps = 200_000;
  let outputSeconds = 0;
  for (let step = 0; step < steps; step += 1) outputSeconds += (10 / steps) / speedAt((step + 0.5) * (10 / steps), [ramp]);
  const expected = outputSeconds * FPS;
  assert.ok(Math.abs(secs.length - expected) <= 2, `expected about ${expected.toFixed(0)} frames, got ${secs.length}`);
});

test("segments cover every frame and reproduce the per-frame seconds", () => {
  const secs = secondsPerFrame(0, 10, [ramp]);
  const segments = toSegments(secs, [ramp]);
  assert.equal(segments.reduce((sum, segment) => sum + segmentFrames(segment), 0), secs.length);
  secs.forEach((sec, frame) => assert.ok(Math.abs(secAtFrame(segments, frame) - sec) < 1e-6, `frame ${frame}`));
  const speeds = segments.filter((segment) => segment.kind === "steady").map((segment) => segment.kind === "steady" && segment.speed);
  assert.deepEqual(speeds, [1, 4, 1]);
});

test("a hold repeats the last second", () => {
  const secs = secondsPerFrame(0, 1, []);
  const segments = toSegments(secs, [], 30);
  assert.equal(secAtFrame(segments, secs.length + 29), secs.at(-1));
});

test("frameAtSec finds the first frame at or after a second", () => {
  const secs = secondsPerFrame(5, 6, []);
  assert.equal(frameAtSec(secs, 5), 0);
  assert.equal(frameAtSec(secs, 5.5), 30);
  assert.equal(frameAtSec(secs, 6), -1);
});
