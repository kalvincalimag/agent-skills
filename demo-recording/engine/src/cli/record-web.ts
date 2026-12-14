// Records a scripted web flow into <out>.mp4 and <out>.clicks.json.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { recordWeb, type Channel, type DemoScript, type Viewport } from "../capture/recorder";
import { probeVideo } from "./ffmpeg";
import { run, userPath } from "./run";

const USAGE = "record-web <script.ts> --out <path-without-extension> [--viewport 1440x900] [--scale 2] [--headed] [--channel chrome|msedge|chromium] [--max-seconds 600]";
const CHANNELS: Channel[] = ["chrome", "msedge", "chromium"];
const LOW_FPS = 50;

function readViewport(value: string): Viewport {
  const match = /^(\d+)x(\d+)$/.exec(value);
  const width = Number(match?.[1]);
  const height = Number(match?.[2]);
  if (!match || width < 200 || height < 200) throw new Error(`--viewport must look like 1440x900 (each side at least 200), not ${value}`);
  return { width, height };
}

function readNumber(name: string, value: string, min: number, max: number): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) throw new Error(`--${name} must be a number from ${min} to ${max}, not ${value}`);
  return number;
}

/** The script's default export: `async function ({ page, rec }) {}`, from an ES module or a CommonJS one. */
async function loadScript(file: string): Promise<DemoScript> {
  if (!fs.existsSync(file)) throw new Error(`no script at ${file}`);
  const loaded = (await import(pathToFileURL(file).href)) as { default?: unknown };
  const exported = loaded.default;
  const script = typeof exported === "function" ? exported : (exported as { default?: unknown } | undefined)?.default;
  if (typeof script !== "function") throw new Error(`${file} must have a default export: export default async function ({ page, rec }) { ... }`);
  return script as DemoScript;
}

export async function runRecordWeb(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      out: { type: "string" },
      viewport: { type: "string", default: "1440x900" },
      scale: { type: "string", default: "2" },
      headed: { type: "boolean", default: false },
      channel: { type: "string", default: "chrome" },
      "max-seconds": { type: "string", default: "600" },
    },
  });
  const [scriptArg] = positionals;
  if (!scriptArg || !values.out) throw new Error(`usage: ${USAGE}`);
  const channel = values.channel as Channel;
  if (!CHANNELS.includes(channel)) throw new Error(`--channel must be ${CHANNELS.join(", ")}, not ${values.channel}`);
  const viewport = readViewport(values.viewport);
  const scale = readNumber("scale", values.scale, 1, 4);
  const maxSeconds = readNumber("max-seconds", values["max-seconds"], 1, 3600);
  const out = userPath(values.out).replace(/\.mp4$/i, "");
  const script = await loadScript(userPath(scriptArg));

  const result = await recordWeb(script, { out, workDir: path.join(run.dir, "tmp"), viewport, scale, headed: values.headed, channel, maxSeconds });

  console.log(`captured ${result.frames} frames in ${result.seconds.toFixed(1)} s: ${result.fps.toFixed(1)} fps overall, ${result.activeFps.toFixed(1)} fps while the page was changing`);
  console.log(`frames written: ${result.megabytes.toFixed(1)} MB (${(result.megabytes / result.seconds).toFixed(1)} MB/s)`);
  if (result.activeFps > 0 && result.activeFps < LOW_FPS) {
    console.warn(`warning: frames came at only ${result.activeFps.toFixed(1)} fps while the page was changing (want ${LOW_FPS}+), so animations may stutter. Close other heavy apps, or record with a smaller --viewport or --scale.`);
  }
  const probe = probeVideo(result.video);
  const count = (kind: string) => result.clicks.events.filter((event) => event.kind === kind).length;
  console.log(`wrote ${result.video} (${probe.width}x${probe.height}, ${probe.fps} fps, ${probe.durationSec.toFixed(2)} s)`);
  console.log(`wrote ${result.clicksFile} (${count("click")} clicks, ${count("type")} typing, ${count("move")} moves)`);
  return 0;
}
