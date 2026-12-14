// Reads a storyboard and everything it points at, and resolves its compositions.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ResolvedDemo } from "../model";
import { clicksSchema, describeIssues, storyboardSchema, type Clicks, type Resolution, type Storyboard } from "../schema";
import { resolveDemo, type CompositionChoice, type Probe, type Problem, type ResolveInput, type VoiceClip } from "../timeline";
import { validateStoryboard } from "../validate";
import { probeDuration, probeVideo } from "./ffmpeg";

export type Selection = { cut: string; mode: "showcase" | "audit" | "both"; resolution?: Resolution };

export type Loaded = {
  file: string;
  dir: string;
  storyboard: Storyboard | null;
  problems: Problem[];
  demos: ResolvedDemo[];
};

const readJson = (file: string): unknown => JSON.parse(fs.readFileSync(file, "utf8"));

export const voicePaths = (dir: string, sceneId: string) => ({
  audio: path.join(dir, "audio", "vo", `${sceneId}.mp3`),
  words: path.join(dir, "audio", "vo", `${sceneId}.words.json`),
  stamp: path.join(dir, "audio", "vo", `${sceneId}.source`),
});

export const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");

/** What `voiceover` wrote beside a clip it generated: the request it sent and the hash of the audio it got back. */
export type VoiceStamp = { request: string; audio: string };

/** The stamp of a clip `voiceover` generated; null for a person's own recording, including one that replaced a generated clip. */
export function readVoiceStamp(files: ReturnType<typeof voicePaths>): VoiceStamp | null {
  if (!fs.existsSync(files.stamp) || !fs.existsSync(files.audio)) return null;
  try {
    const stamp = readJson(files.stamp) as VoiceStamp;
    return stamp.audio === sha256(fs.readFileSync(files.audio)) ? stamp : null;
  } catch {
    return null;
  }
}

export function loadStoryboard(file: string, selection: Selection): Loaded {
  const dir = path.dirname(file);
  const problems: Problem[] = [];
  const error = (message: string) => problems.push({ level: "error", message });
  const loaded: Loaded = { file, dir, storyboard: null, problems, demos: [] };

  let raw: unknown;
  try {
    raw = readJson(file);
  } catch (cause) {
    error(`${file}: ${cause instanceof Error ? cause.message : String(cause)}`);
    return loaded;
  }
  const parsed = storyboardSchema.safeParse(raw);
  if (!parsed.success) {
    for (const message of describeIssues(parsed.error, path.basename(file))) error(message);
    return loaded;
  }
  const storyboard = parsed.data;
  loaded.storyboard = storyboard;

  const inside = (relative: string, what: string): string | null => {
    const full = path.resolve(dir, relative);
    if (path.relative(dir, full).startsWith("..")) {
      error(`${what}: ${relative} is outside the storyboard folder; keep every file the storyboard uses inside it`);
      return null;
    }
    if (!fs.existsSync(full)) {
      error(`${what}: file not found: ${relative}`);
      return null;
    }
    return full;
  };

  const probes: Record<string, Probe> = {};
  const clicks: Record<string, Clicks | null> = {};
  for (const [id, source] of Object.entries(storyboard.sources)) {
    const video = inside(source.file, `source ${id}`);
    if (video) {
      try {
        probes[id] = probeVideo(video);
      } catch (cause) {
        error(`source ${id}: ${cause instanceof Error ? cause.message : String(cause)}`);
      }
    }
    clicks[id] = null;
    if (source.clicks) {
      const clickFile = inside(source.clicks, `source ${id} clicks`);
      if (clickFile) {
        const result = clicksSchema.safeParse(readJson(clickFile));
        if (result.success) clicks[id] = result.data;
        else for (const message of describeIssues(result.error, source.clicks)) error(message);
      }
    }
  }
  if (storyboard.theme.logoPath) inside(storyboard.theme.logoPath, "theme.logoPath");
  if (storyboard.theme.fontPath) inside(storyboard.theme.fontPath, "theme.fontPath");
  if (storyboard.audio.bed) inside(storyboard.audio.bed, "audio.bed");

  const voices: Record<string, VoiceClip> = {};
  for (const scene of storyboard.scenes) {
    if (!scene.voiceover) continue;
    const files = voicePaths(dir, scene.id);
    if (!fs.existsSync(files.audio)) continue;
    const words = fs.existsSync(files.words) ? (readJson(files.words) as { words: VoiceClip["words"] }).words : [];
    voices[scene.id] = { src: mediaPath(path.relative(dir, files.audio)), durationSec: probeDuration(files.audio), words, generated: readVoiceStamp(files) !== null };
  }

  if (problems.some((problem) => problem.level === "error")) return loaded;
  problems.push(...validateStoryboard(storyboard, probes, clicks));
  if (problems.some((problem) => problem.level === "error")) return loaded;

  const input: ResolveInput = { storyboard, probes, clicks, voices, resolution: selection.resolution ?? storyboard.output.resolution, mediaPath };
  const choices: CompositionChoice[] = [];
  if (selection.mode !== "audit") {
    const cuts = selection.cut === "all" ? storyboard.cuts : storyboard.cuts.filter((cut) => cut.id === selection.cut);
    if (!cuts.length) error(`no cut named "${selection.cut}"; cuts: ${storyboard.cuts.map((cut) => cut.id).join(", ")}`);
    choices.push(...cuts.map((cut): CompositionChoice => ({ kind: "cut", cut })));
  }
  if (selection.mode !== "showcase") choices.push({ kind: "audit" });
  for (const choice of choices) {
    const { demo, problems: found } = resolveDemo(input, choice);
    problems.push(...found);
    loaded.demos.push(demo);
  }
  return loaded;
}

/** Path Remotion's staticFile() uses for a file in the storyboard folder. */
export function mediaPath(relative: string): string {
  return `m/${relative.split(path.sep).join("/").replace(/^\.\//, "")}`;
}

export function printProblems(problems: Problem[]): boolean {
  for (const problem of problems) console.error(`${problem.level === "error" ? "error" : "warning"}: ${problem.message}`);
  return !problems.some((problem) => problem.level === "error");
}
