import assert from "node:assert/strict";
import { test } from "node:test";
import { viewAt } from "../../src/camera";
import { clicksSchema, storyboardSchema } from "../../src/schema";
import { resolveDemo, type ResolveInput } from "../../src/timeline";

const storyboard = storyboardSchema.parse({
  version: 2,
  title: "Test",
  sources: { app: { file: "app.mp4", clicks: "app.clicks.json" } },
  scenes: [
    { id: "a", chapter: "Name it", source: "app", in: 0, out: 3 },
    { id: "b", chapter: "Save it", source: "app", in: 3, out: 6,
      ramps: [{ from: 3.8, to: 5.8, speed: 4 }], callouts: [{ text: "Saves the report", click: "Save" }] },
  ],
  cuts: [{ id: "hero", scenes: ["a", "b"] }],
  end: { title: "Done" },
});
const clicks = clicksSchema.parse({
  version: 1, viewport: { width: 1440, height: 900 }, scale: 2, scripted: true,
  events: [
    { t: 2.5, x: 200, y: 200, box: [180, 190, 40, 20], label: "Name" },
    { t: 3.4, x: 300, y: 200, box: [280, 190, 40, 20], label: "Save" },
  ],
});
const input: ResolveInput = {
  storyboard,
  probes: { app: { width: 2880, height: 1800, durationSec: 10, fps: 60, codec: "h264", variableRate: false } },
  clicks: { app: clicks },
  voices: {},
  resolution: "1080p",
  mediaPath: (relative) => relative,
};

test("scenes that continue one another play as one shot: no crossfade, no camera jump, no pointer fade", () => {
  const { demo } = resolveDemo(input, { kind: "cut", cut: storyboard.cuts[0]! });
  const [a, b] = demo.scenes;
  assert.equal(b!.fadeIn, 0);
  assert.equal(b!.from, a!.from + a!.frames);
  const end = viewAt(a!.camera, a!.frames - 1);
  const start = viewAt(b!.camera, 0);
  assert.ok(end.zoom > 1.3, `the camera should be zoomed on the clicks at the cut, not ${end.zoom.toFixed(2)}`);
  assert.ok(Math.abs(end.zoom - start.zoom) < 0.02 && Math.abs(end.cx - start.cx) < 0.01 && Math.abs(end.cy - start.cy) < 0.01, "the camera jumps at the cut");
  assert.equal(b!.cursor!.entering, false);
});

test("a click callout leaves when the camera pulls back, and check warns when that is too soon to read", () => {
  const { demo, problems } = resolveDemo(input, { kind: "cut", cut: storyboard.cuts[0]! });
  const b = demo.scenes[1]!;
  const callout = b.callouts[0]!;
  const pullBack = b.camera.find((move) => move.frame > callout.from && move.to.zoom < move.from.zoom)!;
  assert.ok(callout.from + callout.frames <= pullBack.frame + 12);
  assert.ok(problems.some((problem) => problem.message.includes('callout "Saves the report" shows for only')));
});

test("a continuing scene with its own zoom setting starts from the view the last scene ended on", () => {
  const offAfterAuto = storyboardSchema.parse({ ...storyboard, scenes: [storyboard.scenes[0], { ...storyboard.scenes[1], zoom: "off", callouts: [] }] });
  const { demo } = resolveDemo({ ...input, storyboard: offAfterAuto }, { kind: "cut", cut: offAfterAuto.cuts[0]! });
  const [a, b] = demo.scenes;
  const end = viewAt(a!.camera, a!.frames);
  const start = viewAt(b!.camera, 0);
  assert.ok(end.zoom > 1.3);
  assert.ok(Math.abs(end.zoom - start.zoom) < 0.02 && Math.abs(end.cx - start.cx) < 0.01, `the camera jumps from ${JSON.stringify(end)} to ${JSON.stringify(start)}`);
  assert.ok(viewAt(b!.camera, b!.frames - 1).zoom < 1.01, "a zoom-off scene settles back to wide");
});

test("the audit's timer runs on the recording's clock through every scene", () => {
  const { demo } = resolveDemo(input, { kind: "audit" });
  assert.deepEqual(demo.scenes.map((scene) => scene.timerFromSec), [0, 0]);
});
