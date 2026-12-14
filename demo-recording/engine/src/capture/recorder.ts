// Records a scripted browser session: JPEG frames from Chrome's screencast at device
// pixels, pointer and typing events on the frames' clock, then one ffmpeg encode.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium, type Browser, type Locator, type Page } from "playwright-core";
import { runFfmpeg } from "../cli/ffmpeg";
import { clicksSchema, describeIssues, type Clicks } from "../schema";

export type Channel = "chrome" | "msedge" | "chromium";
export type Viewport = { width: number; height: number };
export type Point = { x: number; y: number };

export type RecordOptions = {
  /** Output path without extension: writes `<out>.mp4` and `<out>.clicks.json`. */
  out: string;
  /** Scratch folder inside the run folder; frames go to `<workDir>/frames`. */
  workDir: string;
  viewport: Viewport;
  scale: number;
  headed: boolean;
  channel: Channel;
  maxSeconds: number;
};

export type Rec = {
  click(locator: Locator, label: string): Promise<void>;
  type(locator: Locator, text: string, label: string, options?: { allowSecretLike?: boolean }): Promise<void>;
  waitFor(locator: Locator, label: string): Promise<void>;
  pause(seconds: number): Promise<void>;
};

export type DemoScript = (context: { page: Page; rec: Rec }) => unknown;

export type RecordResult = {
  video: string;
  clicksFile: string;
  clicks: Clicks;
  frames: number;
  seconds: number;
  fps: number;
  /** Frames per second over the stretches where the page kept changing; frames stop while it is still. */
  activeFps: number;
  megabytes: number;
};

type Frame = { file: string; timestamp: number };
type Box = [number, number, number, number];
type LoggedEvent = { at: number; x: number; y: number; kind: "click" | "type" | "move"; box?: Box; label?: string };
type InputType = "pointerdown" | "input";

const OUTPUT_FPS = 60;
/**
 * Screencast timestamps are swap times, but a frame shows the page as it was at its
 * BeginFrame, one 60 Hz interval earlier (headless Chrome: swap minus the frame's
 * requestAnimationFrame time measured 16.7 ms). Event times count from that moment of
 * the first frame, so an event lands on the video frame that first could show it.
 */
const FRAME_LAG_MS = 1000 / 60;
const CONCAT_RATE = 6000;
const JPEG_QUALITY = 90;
const MIN_FREE_BYTES = 5 * 1024 ** 3;
const GUARD_MS = 2000;
const MOVE_MS = 600;
const MOVE_STEPS = 36;
const TYPE_DELAY_MS = 45;
const REPORT_TIMEOUT_MS = 1000;
const WAIT_TIMEOUT_MS = 60_000;
const ACTIVE_GAP_MS = 100;
const BINDING = "__demoRecordInput";

const SECRET_SHAPES = [
  /(^|\s)sk-/,
  /eyJ[\w-]*\.[\w-]+\.[\w-]+/,
  /[\w-]{16,}\.[\w-]{16,}\.[\w-]{16,}/,
  /[0-9a-f]{32,}/i,
];
const BASE64_RUN = /[A-Za-z0-9+/_-]{32,}/g;

/** True for text shaped like an API key, a JWT, or a long hex or base64 token. */
export function looksSecret(text: string): boolean {
  if (SECRET_SHAPES.some((shape) => shape.test(text))) return true;
  return (text.match(BASE64_RUN) ?? []).some((run) => /\d/.test(run) && /[a-z]/.test(run) && /[A-Z]/.test(run));
}

export const easeInOutCubic = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2);

/** `steps + 1` points from `from` to `to`, both included exactly, spaced by an ease-in-out curve. */
export function easedPath(from: Point, to: Point, steps: number): Point[] {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const progress = easeInOutCubic(index / steps);
    return { x: from.x * (1 - progress) + to.x * progress, y: from.y * (1 - progress) + to.y * progress };
  });
}

/** A path in ffconcat syntax: single-quoted, with each single quote written as '\''. */
export const concatQuote = (file: string) => `'${file.replace(/'/g, "'\\''")}'`;

/**
 * An ffconcat list that shows each frame until the next one and the last until `endAt`.
 * The fine time base keeps timestamps exact; the last file is listed twice because the
 * demuxer drops the duration of the final entry.
 */
export function concatList(frames: Frame[], endAt: number): string {
  const entry = (file: string) => [`file ${concatQuote(file)}`, `option framerate ${CONCAT_RATE}`];
  const lines = ["ffconcat version 1.0"];
  frames.forEach((frame, index) => {
    const until = frames[index + 1]?.timestamp ?? Math.max(endAt, frame.timestamp + 1000 / OUTPUT_FPS);
    lines.push(...entry(frame.file), `duration ${(Math.max(until - frame.timestamp, 1) / 1000).toFixed(6)}`);
  });
  const last = frames.at(-1);
  if (last) lines.push(...entry(last.file));
  return `${lines.join("\n")}\n`;
}

const even = (value: number) => 2 * Math.round(value / 2);
const round = (value: number, places = 2) => Number(value.toFixed(places));
const firstLine = (error: unknown) => (error instanceof Error ? error.message : String(error)).split("\n")[0]!;

async function freeBytes(folder: string): Promise<number> {
  const stats = await fs.promises.statfs(folder);
  return stats.bavail * stats.bsize;
}

async function launchBrowser(options: RecordOptions): Promise<Browser> {
  try {
    return await chromium.launch({ channel: options.channel, headless: !options.headed, args: [`--force-device-scale-factor=${options.scale}`] });
  } catch (error) {
    const message = firstLine(error);
    if (options.channel === "chromium") {
      const installer = path.join(path.dirname(createRequire(import.meta.url).resolve("playwright-core/package.json")), "cli.js");
      throw new Error(`--channel chromium needs Playwright's own Chromium, which is not installed (${message}); use --channel chrome or msedge, or install it with: node "${installer}" install chromium`);
    }
    throw new Error(`cannot start ${options.channel}: ${message}`);
  }
}

/** Reports the page's own time of trusted input events, on the same epoch clock as frame timestamps. */
const reportInputScript = `for (const type of ["pointerdown", "input"]) {
  window.addEventListener(type, (event) => {
    if (event.isTrusted) window[${JSON.stringify(BINDING)}]?.(type, performance.timeOrigin + event.timeStamp);
  }, { capture: true });
}`;

function createRec(page: Page, viewport: Viewport, events: LoggedEvent[], waiting: Map<InputType, (at: number) => void>): Rec {
  let pointer: Point = { x: viewport.width / 2, y: viewport.height / 2 };

  /** Runs `action` and returns the page's time of the trusted `type` event it caused, or its start time when the page reported none. */
  const timed = async (type: InputType, action: () => Promise<void>): Promise<number> => {
    const reported = new Promise<number>((resolve) => waiting.set(type, resolve));
    const startedAt = Date.now();
    await action();
    const at = await Promise.race([reported, sleep(REPORT_TIMEOUT_MS).then(() => startedAt)]);
    waiting.delete(type);
    return at;
  };

  const step = async <T>(name: string, label: string, action: () => Promise<T>): Promise<T> => {
    try {
      return await action();
    } catch (error) {
      throw new Error(`rec.${name}("${label}"): ${firstLine(error)}`);
    }
  };

  const glide = async (to: Point) => {
    if (Math.hypot(to.x - pointer.x, to.y - pointer.y) < 1) return;
    const points = easedPath(pointer, to, MOVE_STEPS);
    const startedAt = Date.now();
    events.push({ at: startedAt, x: pointer.x, y: pointer.y, kind: "move" });
    for (let index = 1; index < points.length; index += 1) {
      const wait = startedAt + (MOVE_MS * index) / MOVE_STEPS - Date.now();
      if (wait > 0) await sleep(wait);
      const point = points[index]!;
      await page.mouse.move(point.x, point.y);
      events.push({ at: Date.now(), x: point.x, y: point.y, kind: "move" });
    }
    pointer = to;
  };

  const click = async (locator: Locator, label: string) => {
    await locator.click({ trial: true });
    const found = await locator.boundingBox();
    if (!found) throw new Error("the element is not on screen");
    const box: Box = [found.x, found.y, found.width, found.height];
    const centre = { x: found.x + found.width / 2, y: found.y + found.height / 2 };
    await glide(centre);
    const at = await timed("pointerdown", () => page.mouse.click(centre.x, centre.y));
    events.push({ at, ...centre, box, label, kind: "click" });
    return { box, centre };
  };

  return {
    click: (locator, label) => step("click", label, async () => {
      await click(locator, label);
    }),
    type: (locator, text, label, options = {}) => step("type", label, async () => {
      if (!options.allowSecretLike && looksSecret(text)) {
        throw new Error("this text looks like a secret (an API key, token or hash), so it is not typed into a recording; type a placeholder, or pass { allowSecretLike: true } as the 4th argument if it is not a secret");
      }
      const { box, centre } = await click(locator, label);
      const at = await timed("input", () => page.keyboard.type(text, { delay: TYPE_DELAY_MS }));
      events.push({ at, ...centre, box, label, kind: "type" });
    }),
    waitFor: (locator, label) => step("waitFor", label, () => locator.waitFor({ state: "visible", timeout: WAIT_TIMEOUT_MS })),
    pause: (seconds) => page.waitForTimeout(seconds * 1000),
  };
}

function toClicks(events: LoggedEvent[], origin: number, options: RecordOptions, file: string): Clicks {
  const timed = [...events].sort((a, b) => a.at - b.at).map(({ at, x, y, box, label, kind }) => ({
    t: round(Math.max(0, (at - origin) / 1000), 4),
    x: round(x),
    y: round(y),
    ...(box ? { box: box.map((value) => round(value)) } : {}),
    ...(label ? { label } : {}),
    kind,
  }));
  const parsed = clicksSchema.safeParse({ version: 1, viewport: options.viewport, scale: options.scale, scripted: true, events: timed });
  if (!parsed.success) throw new Error(`the recorder built an invalid clicks file:\n${describeIssues(parsed.error, file).join("\n")}`);
  return parsed.data;
}

function frameStats(frames: Frame[], endAt: number, bytes: number) {
  const seconds = (endAt - frames[0]!.timestamp) / 1000;
  let activeFrames = 0;
  let activeMs = 0;
  for (let index = 1; index < frames.length; index += 1) {
    const gap = frames[index]!.timestamp - frames[index - 1]!.timestamp;
    if (gap < ACTIVE_GAP_MS) {
      activeFrames += 1;
      activeMs += gap;
    }
  }
  return { seconds, fps: frames.length / seconds, activeFps: activeMs > 0 ? (activeFrames * 1000) / activeMs : 0, megabytes: bytes / 1e6 };
}

/**
 * Runs `script` in a fresh browser while recording, then writes `<out>.mp4` (CFR 60 fps at
 * device pixels) and `<out>.clicks.json`. Stops early when free disk space on the frames'
 * drive drops below 5 GB or the recording runs past `maxSeconds`.
 */
export async function recordWeb(script: DemoScript, options: RecordOptions): Promise<RecordResult> {
  const framesDir = path.join(options.workDir, "frames");
  const size = { width: even(options.viewport.width * options.scale), height: even(options.viewport.height * options.scale) };
  const video = `${options.out}.mp4`;
  const clicksFile = `${options.out}.clicks.json`;
  const frames: Frame[] = [];
  const writes = new Set<Promise<void>>();
  const events: LoggedEvent[] = [];
  const waiting = new Map<InputType, (at: number) => void>();
  let bytes = 0;
  let capturing = false;
  let stopReason: Error | undefined;
  let wake = () => {};
  const stopped = new Promise<void>((resolve) => { wake = resolve; });
  const stop = (reason: Error) => {
    stopReason ??= reason;
    wake();
  };
  let browser: Browser | undefined;
  let guard: NodeJS.Timeout | undefined;

  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  try {
    if ((await freeBytes(framesDir)) < MIN_FREE_BYTES) throw new Error(`less than 5 GB is free on the drive that holds ${framesDir}; free some space first`);
    browser = await launchBrowser(options);
    const context = await browser.newContext({ viewport: options.viewport, deviceScaleFactor: options.scale });
    await context.exposeBinding(BINDING, (_source, type: InputType, at: number) => waiting.get(type)?.(at));
    await context.addInitScript(reportInputScript);
    const page = await context.newPage();
    await page.mouse.move(options.viewport.width / 2, options.viewport.height / 2);

    const startedAt = Date.now();
    guard = setInterval(() => {
      if (Date.now() - startedAt > options.maxSeconds * 1000) stop(new Error(`recording stopped after ${options.maxSeconds} s, the --max-seconds limit`));
      freeBytes(framesDir).then(
        (free) => { if (free < MIN_FREE_BYTES) stop(new Error(`recording stopped: less than 5 GB is free on the drive that holds ${framesDir}`)); },
        (error: unknown) => stop(new Error(`recording stopped: cannot read free disk space (${firstLine(error)})`)),
      );
    }, GUARD_MS);

    capturing = true;
    await page.screencast.start({
      size,
      quality: JPEG_QUALITY,
      fps: OUTPUT_FPS,
      onFrame: async ({ data, timestamp }) => {
        if (!capturing) return;
        const file = `${String(frames.length + 1).padStart(6, "0")}.jpg`;
        frames.push({ file, timestamp });
        bytes += data.length;
        const write = fs.promises.writeFile(path.join(framesDir, file), data)
          .catch((error: unknown) => stop(new Error(`recording stopped: cannot write a frame (${firstLine(error)})`)));
        writes.add(write);
        await write;
        writes.delete(write);
      },
    });

    const running = Promise.resolve().then(() => script({ page, rec: createRec(page, options.viewport, events, waiting) }));
    running.catch(() => {});
    await Promise.race([running, stopped]);
    if (stopReason) throw stopReason;
    const endAt = Date.now();
    capturing = false;
    clearInterval(guard);
    await page.screencast.stop();
    await Promise.all(writes);
    if (stopReason) throw stopReason;
    await browser.close();
    if (!frames.length) throw new Error("no frames were captured; the page never painted");

    frames.sort((a, b) => a.timestamp - b.timestamp);
    const list = path.join(framesDir, "frames.ffconcat");
    fs.writeFileSync(list, concatList(frames, endAt));
    const stats = frameStats(frames, endAt, bytes);
    const clicks = toClicks(events, frames[0]!.timestamp - FRAME_LAG_MS, options, clicksFile);
    fs.mkdirSync(path.dirname(video), { recursive: true });
    runFfmpeg([
      "-f", "concat", "-safe", "0", "-i", list,
      "-vf", `scale=${size.width}:${size.height},fps=${OUTPUT_FPS}`,
      "-frames:v", String(Math.max(1, Math.round(stats.seconds * OUTPUT_FPS))),
      "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-fps_mode", "cfr", "-r", String(OUTPUT_FPS), "-an",
      video,
    ], "encoding the recording");
    fs.writeFileSync(clicksFile, `${JSON.stringify(clicks, null, 2)}\n`);
    return { video, clicksFile, clicks, frames: frames.length, ...stats };
  } finally {
    capturing = false;
    clearInterval(guard);
    await browser?.close().catch(() => {});
    await Promise.allSettled(writes);
    fs.rmSync(framesDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
