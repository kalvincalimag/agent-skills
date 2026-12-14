// Turns a parsed storyboard plus facts about its files into a frame-exact ResolvedDemo
// for one composition (a cut, or the audit). Pure: no file or process access.
import { autoMoves, manualMoves, startFrom, viewAt, zoomCap, type Focus, type UnitBox, type WideSpan } from "./camera";
import { frameAtSec, secondsPerFrame, toSegments, type Ramp } from "./clock";
import { DESIGN_HEIGHT, DESIGN_WIDTH, FPS, type Callout, type CameraMove, type CursorTrack, type Panel, type Rect, type ResolvedDemo, type ResolvedScene } from "./model";
import { resolutions, type ClickEvent, type Clicks, type Cut, type Resolution, type Storyboard, type StoryboardScene } from "./schema";
import { resolveTheme } from "./theme";

export type Probe = { width: number; height: number; durationSec: number; fps: number; codec: string; variableRate: boolean };
export type VoiceClip = { src: string; durationSec: number; words: { text: string; start: number; end: number }[]; generated: boolean };
export type Problem = { level: "error" | "warning"; message: string };
export type CompositionChoice = { kind: "cut"; cut: Cut } | { kind: "audit" };

export type ResolveInput = {
  storyboard: Storyboard;
  probes: Record<string, Probe>;
  clicks: Record<string, Clicks | null>;
  voices: Record<string, VoiceClip>;
  resolution: Resolution;
  mediaPath: (relative: string) => string;
};

const XFADE = 10;
const BAR = 40;
const INTRO_FRAMES = Math.round(1.8 * FPS);
const OUTRO_FRAMES = Math.round(2.5 * FPS);
const AUDIT_CARD_FRAMES = 3 * FPS;
const JUMP_CHIP_SECONDS = 20;
const SCRIPTED_NOTE = "Input scripted; pointer drawn from recorded moves";
const AI_VOICE_NOTE = "Voice: ElevenLabs (AI)";

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const calloutFrames = (text: string) => Math.round(Math.max(1.6, wordCount(text) / 3) * FPS);

export function formatClock(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function fit(aspect: number, maxW: number, maxH: number, bar: number, centerX: number, centerY: number): Rect {
  const w = Math.min(maxW, (maxH - bar) * aspect);
  const h = w / aspect;
  return { x: centerX - w / 2, y: centerY - (h + bar) / 2 + bar, w, h };
}

function placePanels(scene: StoryboardScene, input: ResolveInput): Panel[] {
  const { storyboard, probes } = input;
  const panel = (sourceId: string, maxW: number, maxH: number, centerX: number, centerY: number): Panel => {
    const source = storyboard.sources[sourceId]!;
    const probe = probes[sourceId]!;
    const bar = source.frame === "none" ? 0 : BAR;
    return {
      sourceId,
      src: input.mediaPath(source.file),
      offsetSec: source.offset,
      lastFrame: Math.max(0, Math.floor(probe.durationSec * FPS) - 1),
      frame: source.frame,
      title: source.frame === "window" ? source.title ?? null : null,
      content: fit(probe.width / probe.height, maxW, maxH, bar, centerX, centerY),
      bar,
    };
  };
  const layout = scene.layout;
  if (layout.type === "single") return [panel(scene.source, DESIGN_WIDTH * 0.84, DESIGN_HEIGHT * 0.82, 960, 540)];
  if (layout.type === "pip") {
    const main = panel(scene.source, DESIGN_WIDTH * 0.84, DESIGN_HEIGHT * 0.82, 960, 540);
    const inset = panel(layout.inset, DESIGN_WIDTH * 0.26, DESIGN_HEIGHT * 0.3, 0, 0);
    const margin = 48;
    const totalH = inset.content.h + inset.bar;
    const left = layout.corner.endsWith("left") ? margin : DESIGN_WIDTH - margin - inset.content.w;
    const top = layout.corner.startsWith("top") ? margin : DESIGN_HEIGHT - margin - totalH;
    inset.content = { ...inset.content, x: left, y: top + inset.bar };
    return [main, inset];
  }
  const gap = 32;
  const usable = DESIGN_WIDTH * 0.9 - gap;
  const withWidth = usable * layout.ratio;
  const mainWidth = usable - withWidth;
  const startX = (DESIGN_WIDTH - usable - gap) / 2;
  const withFirst = layout.side === "left";
  const firstW = withFirst ? withWidth : mainWidth;
  const firstCenter = startX + firstW / 2;
  const secondCenter = startX + firstW + gap + (usable - firstW) / 2;
  const main = panel(scene.source, mainWidth, DESIGN_HEIGHT * 0.8, withFirst ? secondCenter : firstCenter, 540);
  const other = panel(layout.with, withWidth, DESIGN_HEIGHT * 0.8, withFirst ? firstCenter : secondCenter, 540);
  return [main, other];
}

type Window = { inSec: number; outSec: number };
/** Where the earliest recording starts on the shared clock: the audit's timer and badge count from here. */
const recordingStart = (storyboard: Storyboard) => Math.min(...Object.values(storyboard.sources).map((source) => source.offset));
/** What auto-zoom needs from a scene, so scenes that play as one shot can share one camera. */
type CameraInput = { focuses: Focus[]; wideSpans: WideSpan[]; cap: number };
type PlannedScene = { scene: StoryboardScene; span: Window };

const CALLOUT_EXIT_FRAMES = 12;
const MIN_CALLOUT_FRAMES = Math.round(1.2 * FPS);

/** True when `next` picks up the same recording, in the same layout, at the instant `previous` ends: the two play as one shot. */
const continues = (previous: PlannedScene, next: PlannedScene) =>
  previous.scene.source === next.scene.source
  && JSON.stringify(previous.scene.layout) === JSON.stringify(next.scene.layout)
  && Math.abs(next.span.inSec - previous.span.outSec) < 0.5 / FPS;

const whooshFrames = (camera: CameraMove[], fadeIn: number, frames: number) => [
  ...camera.filter((move) => move.frame >= 0 && move.frame < frames && move.to.zoom >= 1.3 && move.to.zoom > move.from.zoom).map((move) => move.frame),
  ...(fadeIn > 0 ? [0] : []),
];

/** One auto-zoom camera across scenes that play as one shot, so a cut between them never jumps the view. */
function shareCamera(run: ResolvedScene[], inputs: (CameraInput | null)[]): void {
  if (run.length < 2) return;
  const offsets = run.map((_, index) => run.slice(0, index).reduce((sum, scene) => sum + scene.frames, 0));
  const shifted = <T extends { frame: number }>(items: T[], by: number) => items.map((item) => ({ ...item, frame: item.frame + by }));
  const focuses = inputs.flatMap((input, index) => shifted(input!.focuses, offsets[index]!));
  const wideSpans = inputs.flatMap((input, index) => input!.wideSpans.map((span) => ({ from: span.from + offsets[index]!, to: span.to + offsets[index]! })));
  const moves = autoMoves(focuses, inputs[0]!.cap, wideSpans, offsets.at(-1)! + run.at(-1)!.frames);
  run.forEach((scene, index) => {
    scene.camera = shifted(moves, -offsets[index]!);
    scene.whooshSounds = whooshFrames(scene.camera, scene.fadeIn, scene.frames);
  });
}

/** A callout tied to a click belongs to the moment the camera is on it: it leaves when the camera pulls back. */
function fitCalloutsToCamera(scene: ResolvedScene, problems: Problem[]): void {
  for (const callout of scene.callouts) {
    if (!callout.target) continue;
    const pullBack = scene.camera.find((move) => move.frame > callout.from && move.to.zoom < move.from.zoom);
    if (!pullBack) continue;
    const frames = Math.min(callout.frames, pullBack.frame + CALLOUT_EXIT_FRAMES - callout.from);
    if (frames < MIN_CALLOUT_FRAMES) {
      problems.push({ level: "warning", message: `scene ${scene.id}: callout "${callout.text}" shows for only ${(frames / FPS).toFixed(1)}s because the camera pulls back from its click; start the next speed-up later or use a timed callout` });
    }
    callout.frames = Math.max(1, frames);
  }
}

/** Builds one scene of a composition for the shared-clock span [inSec, outSec). */
function buildScene(scene: StoryboardScene, span: Window, from: number, fadeIn: number, input: ResolveInput, mode: "showcase" | "audit", problems: Problem[]): { scene: ResolvedScene; cameraInput: CameraInput | null } {
  const where = `scene ${scene.id}`;
  const ramps: Ramp[] = scene.ramps.filter((ramp) => ramp.to > span.inSec && ramp.from < span.outSec)
    .map((ramp) => ({ from: Math.max(ramp.from, span.inSec), to: Math.min(ramp.to, span.outSec), speed: ramp.speed }));
  const secs = secondsPerFrame(span.inSec, span.outSec, ramps);
  const voice = mode === "showcase" ? input.voices[scene.id] ?? null : null;
  const holdFrames = voice ? Math.max(0, Math.ceil((voice.durationSec + 0.4) * FPS) - secs.length) : 0;
  const segments = toSegments(secs, ramps, holdFrames);
  const frames = secs.length + holdFrames;
  const panels = placePanels(scene, input);
  const primary = panels[0]!;
  const source = input.storyboard.sources[scene.source]!;
  const probe = input.probes[scene.source]!;
  const clicks = input.clicks[scene.source] ?? null;
  const pixelsPerCss = clicks ? probe.width / clicks.viewport.width : 1;
  const toShared = (event: ClickEvent) => event.t + source.offset;
  const unitBox = (event: ClickEvent): UnitBox => {
    const [x, y, w, h] = event.box ?? [event.x - 24, event.y - 24, 48, 48];
    return { x: (x * pixelsPerCss) / probe.width, y: (y * pixelsPerCss) / probe.height, w: (w * pixelsPerCss) / probe.width, h: (h * pixelsPerCss) / probe.height };
  };
  const frameOf = (sec: number) => (sec < span.inSec ? -1 : frameAtSec(secs, sec));

  const speedBadges = ramps.map((ramp) => {
    const start = Math.max(0, frameOf(ramp.from));
    const end = frameOf(ramp.to);
    return { from: start, frames: (end === -1 ? secs.length : end) - start, speed: ramp.speed };
  });
  const wideSpans = speedBadges.filter((badge) => badge.speed > 2).map((badge) => ({ from: badge.from, to: badge.from + badge.frames }));

  const events = (clicks?.events ?? []).map((event) => ({ event, frame: frameOf(toShared(event)) })).filter((item) => item.frame >= 0);
  const focusEvents = events.filter((item) => item.event.kind !== "move");

  let camera: CameraMove[] = [];
  let cameraInput: CameraInput | null = null;
  const shownWidth = primary.content.w * (resolutions[input.resolution][0] / DESIGN_WIDTH);
  const cap = zoomCap(probe.width, shownWidth);
  if (mode === "showcase" && scene.layout.type !== "split") {
    if (scene.zoom === "auto") {
      cameraInput = { focuses: focusEvents.map((item): Focus => ({ frame: item.frame, box: unitBox(item.event) })), wideSpans, cap };
      camera = autoMoves(cameraInput.focuses, cap, wideSpans, frames);
    } else if (Array.isArray(scene.zoom)) {
      camera = manualMoves(scene.zoom.map((window) => ({
        from: Math.max(0, frameOf(window.at)),
        to: frameOf(window.until) === -1 ? frames : frameOf(window.until),
        box: { x: (window.box[0] * pixelsPerCss) / probe.width, y: (window.box[1] * pixelsPerCss) / probe.height, w: (window.box[2] * pixelsPerCss) / probe.width, h: (window.box[3] * pixelsPerCss) / probe.height },
      })), cap);
    }
  } else if (Array.isArray(scene.zoom) && scene.layout.type === "split") {
    problems.push({ level: "warning", message: `${where}: zoom is ignored in a split layout` });
  }

  let cursor: CursorTrack | null = null;
  const earlier = (clicks?.events ?? []).filter((event) => toShared(event) < span.inSec).at(-1);
  if (clicks && (events.length || earlier)) {
    const track = [...(earlier ? [{ event: earlier, frame: 0 }] : []), ...events];
    cursor = {
      frames: track.map((item) => item.frame),
      xs: track.map((item) => (item.event.x * pixelsPerCss) / probe.width),
      ys: track.map((item) => (item.event.y * pixelsPerCss) / probe.height),
      clickFrames: events.filter((item) => item.event.kind === "click").map((item) => item.frame),
      entering: !earlier,
    };
  }

  const callouts: Callout[] = [];
  if (mode === "showcase") {
    for (const callout of scene.callouts) {
      let start = -1;
      let target: Rect | null = null;
      if ("at" in callout) {
        start = frameOf(callout.at);
        if (start === -1) problems.push({ level: "error", message: `${where}: callout "${callout.text}" at ${callout.at}s is outside the scene` });
      } else if ("click" in callout) {
        const matches = focusEvents.filter((item) => item.event.label === callout.click);
        if (matches.length !== 1) {
          problems.push({ level: "error", message: `${where}: callout "${callout.text}" anchors to click "${callout.click}", which matches ${matches.length} events in the scene; it must match exactly one` });
        } else {
          start = Math.max(0, matches[0]!.frame - Math.round(0.2 * FPS));
          const box = unitBox(matches[0]!.event);
          target = { x: box.x, y: box.y, w: box.w, h: box.h };
        }
      } else {
        const word = callout.word.toLowerCase();
        const hits = (voice?.words ?? []).filter((item) => item.text.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, "") === word);
        const hit = hits[callout.nth - 1];
        if (!hit) problems.push({ level: "error", message: `${where}: callout "${callout.text}" anchors to voice-over word "${callout.word}" #${callout.nth}, which ${voice ? "is not in the recorded line" : "needs a voice-over clip (run voiceover)"}` });
        else start = Math.max(0, Math.round(hit.start * FPS) - 6);
      }
      if (start >= 0) callouts.push({ from: start, frames: Math.min(calloutFrames(callout.text), frames - start), text: callout.text, target });
    }
    callouts.sort((a, b) => a.from - b.from);
    for (let index = 1; index < callouts.length; index += 1) {
      const previous = callouts[index - 1]!;
      if (callouts[index]!.from < previous.from + previous.frames) {
        problems.push({ level: "error", message: `${where}: callouts "${previous.text}" and "${callouts[index]!.text}" overlap; show one at a time` });
      }
    }
  }

  const resolved: ResolvedScene = {
    id: scene.id,
    chapter: scene.chapter,
    from,
    frames,
    fadeIn,
    segments,
    panels,
    camera,
    cursor,
    callouts,
    speedBadges,
    timerFromSec: mode === "audit" ? recordingStart(input.storyboard) : scene.timer ? span.inSec : null,
    label: scene.label ?? null,
    jumpChip: null,
    voice: voice ? { src: voice.src } : null,
    clickSounds: cursor?.clickFrames ?? [],
    whooshSounds: whooshFrames(camera, fadeIn, frames),
  };
  return { scene: resolved, cameraInput };
}

function jumpText(gapSec: number): string {
  return gapSec < 90 ? `${Math.round(gapSec)} s later` : `${Math.round(gapSec / 60)} min later`;
}

/** Audit spans: one continuous stretch of shared time, each instant shown with the layout of the scene that covers it. */
function auditSpans(scenes: StoryboardScene[]): { scene: StoryboardScene; span: Window }[] {
  const ordered = [...scenes].sort((a, b) => a.in - b.in);
  const spans: { scene: StoryboardScene; span: Window }[] = [];
  let cursor = -Infinity;
  for (const scene of ordered) {
    const inSec = Math.max(scene.in, cursor);
    if (inSec >= scene.out) continue;
    const previous = spans.at(-1);
    if (previous) previous.span.outSec = inSec;
    spans.push({ scene, span: { inSec, outSec: scene.out } });
    cursor = scene.out;
  }
  return spans;
}

/** Resolves one composition. Problems are returned, not thrown, so `check` can list them all. */
export function resolveDemo(input: ResolveInput, choice: CompositionChoice): { demo: ResolvedDemo; problems: Problem[] } {
  const { storyboard } = input;
  const problems: Problem[] = [];
  const mode = choice.kind === "audit" ? "audit" : "showcase";
  const sceneById = new Map(storyboard.scenes.map((scene) => [scene.id, scene]));
  const [width, height] = resolutions[input.resolution];
  const xfade = mode === "showcase" ? XFADE : 0;

  const plan = choice.kind === "audit"
    ? auditSpans(storyboard.scenes)
    : choice.cut.scenes.map((id) => {
      const scene = sceneById.get(id)!;
      return { scene, span: { inSec: scene.in, outSec: scene.out } };
    });

  const usedSources = new Set(plan.flatMap(({ scene }) => [scene.source, ...(scene.layout.type === "pip" ? [scene.layout.inset] : scene.layout.type === "split" ? [scene.layout.with] : [])]));
  const scripted = [...usedSources].some((id) => input.clicks[id]?.scripted);
  const hasRamps = plan.some(({ scene, span }) => scene.ramps.some((ramp) => ramp.to > span.inSec && ramp.from < span.outSec));
  const aiVoice = mode === "showcase" && plan.some(({ scene }) => input.voices[scene.id]?.generated);
  let edited = false;

  const introFrames = mode === "showcase" ? INTRO_FRAMES : AUDIT_CARD_FRAMES;
  const scenes: ResolvedScene[] = [];
  const cameraInputs: (CameraInput | null)[] = [];
  const startsShot: boolean[] = [];
  let end = introFrames;
  plan.forEach(({ scene, span }, index) => {
    const previous = plan[index - 1];
    const joined = mode === "showcase" && previous !== undefined && continues(previous, { scene, span });
    const fadeIn = joined ? 0 : xfade;
    const { scene: resolved, cameraInput } = buildScene(scene, span, end - fadeIn, fadeIn, input, mode, problems);
    if (mode === "showcase" && previous) {
      const gap = span.inSec - previous.span.outSec;
      if (Math.abs(gap) > 0.5) edited = true;
      if (gap > JUMP_CHIP_SECONDS) resolved.jumpChip = jumpText(gap);
    }
    scenes.push(resolved);
    cameraInputs.push(cameraInput);
    startsShot.push(!joined);
    end = resolved.from + resolved.frames;
  });
  const sharesCamera = scenes.map((_, index) => !startsShot[index] && cameraInputs[index] !== null && cameraInputs[index - 1] !== null);
  let runStart = 0;
  for (let index = 1; index <= scenes.length; index += 1) {
    if (index < scenes.length && sharesCamera[index]) continue;
    shareCamera(scenes.slice(runStart, index), cameraInputs.slice(runStart, index));
    runStart = index;
  }
  scenes.forEach((scene, index) => {
    if (startsShot[index] || sharesCamera[index]) return;
    const previous = scenes[index - 1]!;
    scene.camera = startFrom(scene.camera, viewAt(previous.camera, previous.frames));
    scene.whooshSounds = whooshFrames(scene.camera, scene.fadeIn, scene.frames);
  });
  for (const scene of scenes) fitCalloutsToCamera(scene, problems);

  const chapters: ResolvedDemo["chapters"] = [];
  scenes.forEach((scene, index) => {
    if (index === 0 || scenes[index - 1]!.chapter !== scene.chapter) chapters.push({ from: scene.from, index: chapters.length + 1, total: 0, name: scene.chapter });
  });
  chapters.forEach((chapter) => { chapter.total = chapters.length; });
  if (mode === "showcase" && (chapters.length < 3 || chapters.length > 7)) {
    problems.push({ level: "warning", message: `${choice.kind === "cut" ? `cut ${choice.cut.id}` : "audit"}: ${chapters.length} chapters; 3 to 7 read best (fewer is fine for a short hero cut)` });
  }

  const disclosures = [
    ...(scripted ? [SCRIPTED_NOTE] : []),
    ...(aiVoice ? [AI_VOICE_NOTE] : []),
    ...(hasRamps ? ["Sped up where marked"] : []),
    ...(edited ? ["Edited for length"] : []),
    ...storyboard.disclosures,
  ];

  const outroFrames = mode === "showcase" ? OUTRO_FRAMES : AUDIT_CARD_FRAMES;
  const outroFrom = end - xfade;
  const total = outroFrom + outroFrames;

  let auditBadge: string | null = null;
  if (mode === "audit" && plan.length) {
    const ends = Object.entries(storyboard.sources).map(([id, source]) => source.offset + (input.probes[id]?.durationSec ?? 0));
    const origin = recordingStart(storyboard);
    const first = plan[0]!.span.inSec;
    const last = plan.at(-1)!.span.outSec;
    auditBadge = `Continuous capture · ${formatClock(first - origin)}–${formatClock(last - origin)} of ${formatClock(Math.max(...ends) - origin)}${hasRamps ? " · sped-up parts marked" : ""}`;
  }

  if (choice.kind === "cut" && choice.cut.target) {
    const [low, high] = choice.cut.target;
    const seconds = total / FPS;
    if (seconds < low || seconds > high) problems.push({ level: "warning", message: `cut ${choice.cut.id}: ${seconds.toFixed(1)}s is outside its target of ${low}–${high}s` });
  }

  const demo: ResolvedDemo = {
    id: choice.kind === "audit" ? "audit" : choice.cut.id,
    mode,
    width,
    height,
    frames: total,
    theme: resolveTheme(storyboard.theme, input.mediaPath),
    intro: { frames: introFrames, title: storyboard.title, subtitle: mode === "audit" ? "Audit cut: continuous capture" : storyboard.subtitle ?? null, note: mode === "showcase" && scripted ? SCRIPTED_NOTE : null, disclosures: mode === "audit" ? disclosures : [] },
    outro: { from: outroFrom, frames: outroFrames, title: storyboard.end.title, recap: storyboard.end.recap ?? null, disclosures },
    scenes,
    chapters,
    auditBadge,
    sfx: mode === "showcase" && storyboard.audio.sfx,
    bed: mode === "showcase" && storyboard.audio.bed ? { src: input.mediaPath(storyboard.audio.bed), volume: storyboard.audio.bedVolume } : null,
  };
  return { demo, problems };
}
