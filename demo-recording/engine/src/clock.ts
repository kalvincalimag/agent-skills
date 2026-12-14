// Maps scene frames to shared-clock seconds, with smooth speed ramps.
import { FPS, type Segment } from "./model";

export type Ramp = { from: number; to: number; speed: number };

/** Source seconds an easing window spans, so the speed change takes about 0.4 s on screen. */
export const easeSeconds = (speed: number) => (0.4 * (1 + speed)) / 2;

const smoothstep = (p: number) => p * p * (3 - 2 * p);

export function speedAt(sec: number, ramps: Ramp[]): number {
  for (const ramp of ramps) {
    if (sec < ramp.from || sec >= ramp.to) continue;
    const window = easeSeconds(ramp.speed);
    if (sec < ramp.from + window) return 1 + (ramp.speed - 1) * smoothstep((sec - ramp.from) / window);
    if (sec >= ramp.to - window) return ramp.speed + (1 - ramp.speed) * smoothstep((sec - (ramp.to - window)) / window);
    return ramp.speed;
  }
  return 1;
}

/** Shared-clock second shown at each scene frame, from `inSec` until `outSec` is reached. */
export function secondsPerFrame(inSec: number, outSec: number, ramps: Ramp[]): number[] {
  const secs: number[] = [];
  let sec = inSec;
  while (sec < outSec - 1e-9) {
    secs.push(sec);
    sec += speedAt(sec, ramps) / FPS;
  }
  return secs;
}

/** Groups frames into steady stretches (one video element each) and eased frames (one per frame). */
export function toSegments(secs: number[], ramps: Ramp[], holdFrames = 0): Segment[] {
  const segments: Segment[] = [];
  let index = 0;
  while (index < secs.length) {
    const speed = speedAt(secs[index]!, ramps);
    const steady = speed === 1 || ramps.some((ramp) => ramp.speed === speed);
    let end = index + 1;
    if (steady) {
      while (end < secs.length && speedAt(secs[end]!, ramps) === speed) end += 1;
      segments.push({ kind: "steady", from: index, frames: end - index, startSec: secs[index]!, speed });
    } else {
      while (end < secs.length) {
        const next = speedAt(secs[end]!, ramps);
        if (next === 1 || ramps.some((ramp) => ramp.speed === next)) break;
        end += 1;
      }
      segments.push({ kind: "eased", from: index, secs: secs.slice(index, end) });
    }
    index = end;
  }
  if (holdFrames > 0 && secs.length) segments.push({ kind: "eased", from: secs.length, secs: Array(holdFrames).fill(secs.at(-1)) });
  return segments;
}

export function segmentFrames(segment: Segment): number {
  return segment.kind === "steady" ? segment.frames : segment.secs.length;
}

/** Shared-clock second at a scene frame. */
export function secAtFrame(segments: Segment[], frame: number): number {
  for (const segment of segments) {
    const local = frame - segment.from;
    if (local < 0 || local >= segmentFrames(segment)) continue;
    return segment.kind === "steady" ? segment.startSec + (local * segment.speed) / FPS : segment.secs[local]!;
  }
  const last = segments.at(-1);
  if (!last) return 0;
  return secAtFrame(segments, last.from + segmentFrames(last) - 1);
}

const SAME_INSTANT = 1e-6;

/** First scene frame showing `sec` or later; -1 when the scene never reaches it. */
export function frameAtSec(secs: number[], sec: number): number {
  let low = 0;
  let high = secs.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (secs[mid]! < sec - SAME_INSTANT) low = mid + 1;
    else high = mid;
  }
  return low < secs.length ? low : -1;
}
