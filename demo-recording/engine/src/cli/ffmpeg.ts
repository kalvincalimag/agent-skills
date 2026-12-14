// ffmpeg and ffprobe from PATH, always spawned with argument arrays (no shell).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { Probe } from "../timeline";

export function runFfmpeg(args: string[], what: string): void {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`ffmpeg failed while ${what}:\n${(result.stderr || "").trim().slice(-1500)}`);
}

const ratio = (value: string | undefined) => {
  const [top, bottom] = (value ?? "0/1").split("/").map(Number);
  return bottom ? top! / bottom : 0;
};

export function probeVideo(file: string): Probe {
  const result = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate,codec_name:format=duration", "-of", "json", file], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`cannot read ${file}: ${(result.stderr || "").trim()}`);
  const data = JSON.parse(result.stdout) as { streams?: { width: number; height: number; r_frame_rate: string; avg_frame_rate: string; codec_name: string }[]; format?: { duration?: string } };
  const stream = data.streams?.[0];
  if (!stream) throw new Error(`${file} has no video stream`);
  const nominal = ratio(stream.r_frame_rate);
  const average = ratio(stream.avg_frame_rate);
  return {
    width: stream.width,
    height: stream.height,
    durationSec: Number(data.format?.duration ?? 0),
    fps: average || nominal,
    codec: stream.codec_name,
    variableRate: nominal > 0 && average > 0 && Math.abs(nominal - average) / nominal > 0.01,
  };
}

export function probeDuration(file: string): number {
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`cannot read ${file}: ${(result.stderr || "").trim()}`);
  return Number(result.stdout.trim());
}

/** A system font for frame labels, written in ffmpeg filter syntax; null when none is found. */
export function labelFont(): string | null {
  const candidates = [
    path.join(process.env.WINDIR ?? "C:/Windows", "Fonts", "segoeui.ttf"),
    path.join(process.env.WINDIR ?? "C:/Windows", "Fonts", "arial.ttf"),
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/Library/Fonts/Arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans.ttf",
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  return found ? found.replace(/\\/g, "/").replace(/:/g, "\\:") : null;
}
