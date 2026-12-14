// Auto-zoom: turns recorded clicks into spring camera moves, and evaluates the camera at a frame.
import { spring } from "remotion";
import { DESIGN_HEIGHT, DESIGN_WIDTH, FPS, type CameraMove, type Rect, type View } from "./model";

export const WIDE: View = { zoom: 1, cx: 0.5, cy: 0.5 };
export const CAMERA_SPRING = { damping: 26, stiffness: 120, mass: 1, overshootClamping: true };

const LEAD_FRAMES = Math.round(0.6 * FPS);
const IDLE_FRAMES = Math.round(1.5 * FPS);
const GROUP_GAP_FRAMES = Math.round(1.5 * FPS);
/** A click target is small, so the camera shows it with room around it; a zoom window is the region to show, with a small margin. */
const CLICK_PADDING = 2.5;
const WINDOW_PADDING = 1.15;
const MIN_USEFUL_ZOOM = 1.15;
const GROUP_MIN_ZOOM = 1.3;

/** A box in 0..1 of the primary source. */
export type UnitBox = { x: number; y: number; w: number; h: number };
export type Focus = { frame: number; box: UnitBox };
/** Scene frames during which the camera must stay wide (fast speed ramps). */
export type WideSpan = { from: number; to: number };

/** Largest zoom before the source's own pixels are enlarged by more than 15 %. */
export function zoomCap(sourceWidth: number, shownWidth: number): number {
  return Math.min(2.2, Math.max(1, (sourceWidth / shownWidth) * 1.15));
}

/** Keeps the visible window inside the source. */
export function clampView(view: View): View {
  const half = 0.5 / view.zoom;
  return { zoom: view.zoom, cx: Math.min(1 - half, Math.max(half, view.cx)), cy: Math.min(1 - half, Math.max(half, view.cy)) };
}

const union = (a: UnitBox, b: UnitBox): UnitBox => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

function viewFor(box: UnitBox, cap: number, padding = CLICK_PADDING): View {
  const zoom = Math.min(cap, 1 / Math.max(box.w * padding, 1e-3), 1 / Math.max(box.h * padding, 1e-3));
  return clampView({ zoom: Math.max(1, zoom), cx: box.x + box.w / 2, cy: box.y + box.h / 2 });
}

type Target = { frame: number; view: View };

function addMoves(targets: Target[]): CameraMove[] {
  const ordered = [...targets].sort((a, b) => a.frame - b.frame);
  const moves: CameraMove[] = [];
  for (const target of ordered) {
    const previous = moves.at(-1);
    if (previous && target.frame <= previous.frame) {
      previous.to = target.view;
      continue;
    }
    moves.push({ frame: target.frame, from: viewAt(moves, target.frame), to: target.view });
  }
  return moves;
}

/** Camera moves from clicks: zoom in before each group of nearby clicks, back out after a pause. */
export function autoMoves(focuses: Focus[], cap: number, wideSpans: WideSpan[], sceneFrames: number): CameraMove[] {
  const inWide = (frame: number) => wideSpans.some((span) => frame >= span.from && frame < span.to);
  const usable = focuses.filter((focus) => !inWide(focus.frame)).sort((a, b) => a.frame - b.frame);
  const groups: { first: number; last: number; box: UnitBox }[] = [];
  for (const focus of usable) {
    const group = groups.at(-1);
    if (group && focus.frame - group.last < GROUP_GAP_FRAMES && viewFor(union(group.box, focus.box), cap).zoom >= GROUP_MIN_ZOOM) {
      group.last = focus.frame;
      group.box = union(group.box, focus.box);
    } else groups.push({ first: focus.frame, last: focus.frame, box: focus.box });
  }
  const targets: Target[] = [];
  groups.forEach((group, index) => {
    const view = viewFor(group.box, cap);
    if (view.zoom < MIN_USEFUL_ZOOM) return;
    targets.push({ frame: Math.max(0, group.first - LEAD_FRAMES), view });
    const next = groups[index + 1];
    const out = group.last + IDLE_FRAMES;
    const wideStart = wideSpans.find((span) => span.from > group.last)?.from ?? Infinity;
    if ((!next || next.first - LEAD_FRAMES > out) && out < sceneFrames) targets.push({ frame: Math.min(out, wideStart), view: WIDE });
    else if (wideStart < (next?.first ?? Infinity)) targets.push({ frame: wideStart, view: WIDE });
  });
  return addMoves(targets);
}

/** Camera moves from explicit zoom windows in the storyboard. */
export function manualMoves(windows: { from: number; to: number; box: UnitBox }[], cap: number): CameraMove[] {
  return addMoves(windows.flatMap((window) => [
    { frame: window.from, view: viewFor(window.box, cap, WINDOW_PADDING) },
    { frame: window.to, view: WIDE },
  ]));
}

/** The same moves, starting from `view` instead of wide: the camera holds that view until the first move, which leaves from it. */
export function startFrom(moves: CameraMove[], view: View): CameraMove[] {
  const [first, ...rest] = moves;
  if (!first) return view.zoom === WIDE.zoom && view.cx === WIDE.cx && view.cy === WIDE.cy ? [] : [{ frame: 0, from: view, to: WIDE }];
  if (first.frame <= 0) return [{ ...first, from: view }, ...rest];
  return [{ frame: 0, from: view, to: view }, { ...first, from: view }, ...rest];
}

/** The camera at a scene frame. */
export function viewAt(moves: CameraMove[], frame: number): View {
  let active: CameraMove | undefined;
  for (const move of moves) {
    if (move.frame > frame) break;
    active = move;
  }
  if (!active) return WIDE;
  const progress = spring({ frame: frame - active.frame, fps: FPS, config: CAMERA_SPRING });
  const mix = (a: number, b: number) => a + (b - a) * progress;
  return clampView({ zoom: mix(active.from.zoom, active.to.zoom), cx: mix(active.from.cx, active.to.cx), cy: mix(active.from.cy, active.to.cy) });
}

export type StageTransform = { x: number; y: number; scale: number };

/**
 * Clamps the focus on one axis so as little canvas shows as the zoom allows: once the zoomed content
 * is larger than the screen it covers the screen edge to edge, and until then it stays wholly on screen.
 */
function fitAxis(center: number, zoom: number, anchor: number, size: number, screen: number): number {
  const startMeetsEdge = anchor / (zoom * size);
  const endMeetsEdge = 1 - (screen - anchor) / (zoom * size);
  return Math.min(Math.max(startMeetsEdge, endMeetsEdge), Math.max(Math.min(startMeetsEdge, endMeetsEdge), center));
}

/** Translate and scale for the stage, so the camera's focus point sits where the content's centre sits at zoom 1. */
export function stageTransform(content: Rect, view: View): StageTransform {
  const anchorX = content.x + content.w / 2;
  const anchorY = content.y + content.h / 2;
  const focusX = content.x + fitAxis(view.cx, view.zoom, anchorX, content.w, DESIGN_WIDTH) * content.w;
  const focusY = content.y + fitAxis(view.cy, view.zoom, anchorY, content.h, DESIGN_HEIGHT) * content.h;
  return { scale: view.zoom, x: anchorX - view.zoom * focusX, y: anchorY - view.zoom * focusY };
}

/** Where a design-space point lands on screen under a stage transform. */
export const toScreen = (transform: StageTransform, x: number, y: number) => ({ x: transform.x + transform.scale * x, y: transform.y + transform.scale * y });
