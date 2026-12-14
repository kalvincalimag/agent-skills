import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import fs from "node:fs";
import path from "node:path";
import type { ResolvedDemo } from "../model";
import { readSelection } from "./args";
import { runFfmpeg } from "./ffmpeg";
import { loadStoryboard, printProblems } from "./load";
import { reviewDemo } from "./review";
import { stagePublic } from "./run";

const hasAudio = (demo: ResolvedDemo) => demo.sfx || demo.bed !== null || demo.scenes.some((scene) => scene.voice);

/** Renders the selected compositions to `<output dir>/<id>.mp4`, then writes their review files. */
export async function runRender(args: string[]): Promise<number> {
  const { file, selection, rest } = readSelection(args, { cut: "all", mode: "showcase" });
  const loaded = loadStoryboard(file, selection);
  if (!printProblems(loaded.problems) || !loaded.storyboard) return 1;
  const outDir = path.resolve(loaded.dir, loaded.storyboard.output.dir);
  fs.mkdirSync(outDir, { recursive: true });

  const { publicDir, entry } = stagePublic(loaded.dir, loaded.demos);
  const inputProps = { demos: loaded.demos };
  console.log("bundling...");
  const serveUrl = await bundle({ entryPoint: entry, publicDir, webpackOverride: (config) => enableTailwind(config) });

  for (const demo of loaded.demos) {
    const output = path.join(outDir, `${demo.id}.mp4`);
    const composition = await selectComposition({ serveUrl, id: demo.id, inputProps });
    const started = Date.now();
    let reported = -1;
    await renderMedia({
      composition,
      serveUrl,
      inputProps,
      codec: "h264",
      crf: 16,
      x264Preset: "medium",
      pixelFormat: "yuv420p",
      outputLocation: output,
      muted: !hasAudio(demo),
      concurrency: typeof rest.concurrency === "string" ? Number(rest.concurrency) : null,
      onProgress: ({ progress }) => {
        const step = Math.floor(progress * 10);
        if (step > reported) {
          reported = step;
          console.log(`${demo.id}: ${step * 10}%`);
        }
      },
    });
    if (hasAudio(demo)) {
      const normalized = `${output}.loudnorm.mp4`;
      runFfmpeg(["-i", output, "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", normalized], "normalizing loudness");
      fs.renameSync(normalized, output);
    }
    console.log(`wrote ${output} in ${((Date.now() - started) / 1000).toFixed(0)}s`);
    const reviewDir = reviewDemo(demo, output, outDir);
    console.log(`review every file in ${reviewDir}`);
  }
  return 0;
}
