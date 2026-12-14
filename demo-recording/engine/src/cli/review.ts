// Review files for a rendered composition: contact sheets, cut strips, secrets-scan frames, timeline.
import fs from "node:fs";
import path from "node:path";
import { FPS, type ResolvedDemo } from "../model";
import { readSelection } from "./args";
import { labelFont, runFfmpeg } from "./ffmpeg";
import { loadStoryboard, printProblems } from "./load";
import { describeTimeline } from "./report";
import { run } from "./run";

const STRIP_OFFSETS = [-30, -1, 1, 30];
const PII_STEP = 2 * FPS;

const unique = (frames: number[], last: number) => [...new Set(frames.map((frame) => Math.min(last, Math.max(0, Math.round(frame)))))].sort((a, b) => a - b);

/** Frames for the contact sheets: the intro, each scene at 60 %, each callout's middle, the outro. */
export function sheetFrames(demo: ResolvedDemo): number[] {
  return unique([
    demo.intro.frames / 2,
    ...demo.scenes.flatMap((scene) => [scene.from + scene.frames * 0.6, ...scene.callouts.map((callout) => scene.from + callout.from + callout.frames / 2)]),
    demo.outro.from + demo.outro.frames / 2,
  ], demo.frames - 1);
}

/** The cut points: each scene start and the outro start, in the middle of the crossfade. */
export function cutPoints(demo: ResolvedDemo): number[] {
  return [...demo.scenes.map((scene) => scene.from + Math.floor(scene.fadeIn / 2)), demo.outro.from + (demo.mode === "showcase" ? 5 : 0)];
}

/** Frames the secrets and personal-data scan reads: every 2 s, scene edges, clicks and callouts. */
export function piiFrames(demo: ResolvedDemo): number[] {
  const grid = Array.from({ length: Math.ceil(demo.frames / PII_STEP) }, (_, index) => index * PII_STEP);
  return unique([
    ...grid,
    ...demo.scenes.flatMap((scene) => [
      scene.from + scene.fadeIn,
      scene.from + scene.frames - 1,
      ...(scene.cursor?.clickFrames ?? []).map((frame) => scene.from + frame + 18),
      ...scene.callouts.map((callout) => scene.from + callout.from + callout.frames / 2),
    ]),
  ], demo.frames - 1);
}

function extract(video: string, frames: number[], folder: string, width: number, label: boolean): string[] {
  fs.mkdirSync(folder, { recursive: true });
  const font = label ? labelFont() : null;
  const select = `select='${frames.map((frame) => `eq(n\\,${frame})`).join("+")}'`;
  const text = font ? `,drawtext=fontfile='${font}':text='%{pts\\:hms}':x=14:y=12:fontsize=${Math.round(width / 28)}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6` : "";
  runFfmpeg(["-i", video, "-vf", `${select},scale=${width}:-2${text}`, "-fps_mode", "passthrough", path.join(folder, "%04d.png")], "extracting review frames");
  return frames.map((_, index) => path.join(folder, `${String(index + 1).padStart(4, "0")}.png`));
}

/** Writes `<out>/review/<id>/` and returns its path. */
export function reviewDemo(demo: ResolvedDemo, video: string, outDir: string): string {
  const folder = path.join(outDir, "review", demo.id);
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });
  const scratch = path.join(run.dir, "tmp", `review-${demo.id}`);

  const sheets = extract(video, sheetFrames(demo), path.join(scratch, "sheet"), 640, true);
  runFfmpeg(["-i", path.join(scratch, "sheet", "%04d.png"), "-vf", "tile=3x3:padding=8:color=0x111114", path.join(folder, "sheet-%02d.png")], "tiling contact sheets");

  const points = cutPoints(demo);
  const stripFrames = points.flatMap((point) => STRIP_OFFSETS.map((offset) => point + offset));
  const stripFiles = extract(video, unique(stripFrames, demo.frames - 1), path.join(scratch, "strip"), 480, true);
  const byFrame = new Map(unique(stripFrames, demo.frames - 1).map((frame, index) => [frame, stripFiles[index]!]));
  points.forEach((point, index) => {
    const inputs = STRIP_OFFSETS.map((offset) => byFrame.get(Math.min(demo.frames - 1, Math.max(0, point + offset)))!);
    runFfmpeg([...inputs.flatMap((input) => ["-i", input]), "-filter_complex", "hstack=inputs=4", path.join(folder, `cut-${String(index + 1).padStart(2, "0")}.png`)], "building cut strips");
  });

  const piiFolder = path.join(folder, "pii");
  const pii = piiFrames(demo);
  const files = extract(video, pii, piiFolder, demo.width >= 1920 ? 1920 : demo.width, false);
  files.forEach((file, index) => {
    const sec = pii[index]! / FPS;
    fs.renameSync(file, path.join(piiFolder, `${String(index + 1).padStart(4, "0")}_${Math.floor(sec / 60)}m${(sec % 60).toFixed(2).padStart(5, "0")}s.png`));
  });

  fs.writeFileSync(path.join(folder, "timeline.txt"), `${describeTimeline(demo)}\n\nsheets: ${sheets.length} frames; cut strips: ${points.length}; pii frames: ${pii.length}\n`);
  fs.rmSync(scratch, { recursive: true, force: true });
  return folder;
}

/** Rebuilds the review files from videos already rendered. */
export async function runReview(args: string[]): Promise<number> {
  const { file, selection } = readSelection(args, { cut: "all", mode: "showcase" });
  const loaded = loadStoryboard(file, selection);
  if (!printProblems(loaded.problems) || !loaded.storyboard) return 1;
  const outDir = path.resolve(loaded.dir, loaded.storyboard.output.dir);
  for (const demo of loaded.demos) {
    const video = path.join(outDir, `${demo.id}.mp4`);
    if (!fs.existsSync(video)) {
      console.error(`${video} does not exist; run render first`);
      return 1;
    }
    console.log(`review every file in ${reviewDemo(demo, video, outDir)}`);
  }
  return 0;
}
