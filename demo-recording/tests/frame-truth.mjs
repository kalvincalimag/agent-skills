// Checks a render of the frame-coded fixture against what the storyboard asks for.
// The fixture clip draws its own frame number as 12 black/white blocks (bit 0 on the left) along its top edge.
// usage: node frame-truth.mjs <video> <check --json output> <composition id> <hero|audit>
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [video, timelineFile, demoId, kind] = process.argv.slice(2);
const { demos } = JSON.parse(fs.readFileSync(timelineFile, "utf8"));
const demo = demos.find((candidate) => candidate.id === demoId);
if (!demo) throw new Error(`no composition ${demoId} in ${timelineFile}`);
const scale = demo.width / 1920;
const failures = [];
const expect = (ok, message) => {
  if (!ok) failures.push(message);
};

function decode(content, from, to) {
  const crop = {
    x: Math.round(content.x * scale),
    y: Math.round((content.y + content.h * 0.025) * scale),
    w: Math.round(content.w * scale),
    h: Math.max(2, Math.round(content.h * 0.05 * scale)),
  };
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-vf", `select='between(n\\,${from}\\,${to})',crop=${crop.w}:${crop.h}:${crop.x}:${crop.y},scale=12:1:flags=area,format=gray`, "-fps_mode", "passthrough", "-f", "rawvideo", "-"], { maxBuffer: 1 << 26 });
  const codes = [];
  for (let frame = 0; frame < raw.length / 12; frame += 1) {
    let code = 0;
    for (let bit = 0; bit < 12; bit += 1) if (raw[frame * 12 + bit] > 128) code |= 1 << bit;
    codes.push(code);
  }
  return codes;
}

/** The spread of grey levels in a design-space region of one frame: a flat canvas is near 0, text is not. */
function spread(frame, region) {
  const crop = [region.w, region.h, region.x, region.y].map((value) => Math.round(value * scale));
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", video, "-vf", `select='eq(n\\,${frame})',crop=${crop.join(":")},format=gray`, "-frames:v", "1", "-f", "rawvideo", "-"]);
  return Math.max(...raw) - Math.min(...raw);
}

const steps = (codes) => codes.slice(1).map((code, index) => code - codes[index]);
const longestRun = (values, wanted) => values.reduce((best, value, index) => {
  if (value !== wanted) return { run: 0, best: best.best };
  const run = best.run + 1;
  return { run, best: Math.max(best.best, run) };
}, { run: 0, best: 0 }).best;
const near = (actual, wanted, label) => expect(Math.abs(actual - wanted) <= 1, `${label}: ${actual}, expected ${wanted} ±1`);

const frames = Number(execFileSync("ffprobe", ["-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "default=nw=1:nk=1", video]).toString().trim());
near(frames, demo.frames, "frame count against check's prediction");

const [first, second] = demo.scenes;
/** Frames where only this scene shows: after its fade-in, before the next scene or the outro fades over it. */
const shown = (scene, index) => {
  const next = demo.scenes[index + 1]?.from ?? demo.outro.from;
  return { start: scene.from + scene.fadeIn, end: Math.min(scene.from + scene.frames, next) - 1, cut: scene.from + scene.frames - Math.min(scene.from + scene.frames, next) };
};
if (kind === "hero") {
  const one = shown(first, 0);
  const a = decode(first.panels[0].content, one.start, one.end);
  a.forEach((code, index) => near(code, first.fadeIn + index, `scene ${first.id} frame ${first.fadeIn + index}`));
  const two = shown(second, 1);
  const b = decode(second.panels[0].content, two.start, two.end);
  const bSteps = steps(b);
  near(b[0], 180 + second.fadeIn, `scene ${second.id} first frame`);
  expect(second.fadeIn === 0, `scenes ${first.id} and ${second.id} continue one another but crossfade`);
  const across = decode(first.panels[0].content, second.from - 20, second.from + 20);
  expect(steps(across).every((step) => step === 1), `the cut from ${first.id} to ${second.id} is not seamless (steps ${[...new Set(steps(across))].join(",")})`);
  near(b.at(-1), 659 - two.cut, `scene ${second.id} last frame`);
  expect(bSteps.every((step) => step >= 0 && step <= 5), `scene ${second.id}: steps outside 0–5: ${[...new Set(bSteps)].join(",")}`);
  expect(longestRun(bSteps, 4) >= 45, `scene ${second.id}: the ×4 stretch plays 4 source frames per frame for only ${longestRun(bSteps, 4)} frames`);
  expect(longestRun(bSteps.slice(0, 40), 1) >= 30, `scene ${second.id}: does not start at 1x`);
  expect(longestRun(bSteps.slice(-40), 1) >= 30, `scene ${second.id}: does not end at 1x`);
} else {
  const content = first.panels[0].content;
  expect(demo.scenes.every((scene) => JSON.stringify(scene.panels[0].content) === JSON.stringify(content)), "audit: the panel moves between scenes");
  const start = shown(first, 0).start;
  const end = shown(demo.scenes.at(-1), demo.scenes.length - 1);
  const codes = decode(content, start, end.end);
  const all = steps(codes);
  near(codes[0], first.fadeIn, "audit first frame");
  near(codes.at(-1), 659 - end.cut, "audit last frame");
  expect(all.every((step) => step >= 1 && step <= 5), `audit: a frame repeats or jumps (steps ${[...new Set(all)].join(",")})`);
  const boundary = second.from - start;
  expect(second.fadeIn === 0 && all.slice(boundary - 20, boundary + 20).every((step) => step === 1), "audit: not continuous across the scene boundary");
  const middle = second.from + Math.floor(second.frames / 2);
  expect(spread(middle, { x: 660, y: 990, w: 600, h: 50 }) > 60, "audit: no continuous-capture badge at the bottom");
  expect(spread(middle, { x: 1560, y: 40, w: 310, h: 90 }) > 60, "audit: no timer or speed badge at the top right");
}

if (failures.length) {
  console.error(`${kind} frame truth failed:\n  ${failures.slice(0, 12).join("\n  ")}${failures.length > 12 ? `\n  ...and ${failures.length - 12} more` : ""}`);
  process.exit(1);
}
console.log(`${kind} frame truth: ${frames} frames, every decoded frame as expected`);
