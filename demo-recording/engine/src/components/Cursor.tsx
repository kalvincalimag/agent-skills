import { interpolate, useCurrentFrame } from "remotion";
import type { CursorTrack, Rect, Theme } from "../model";
import { alpha } from "./style";

const RING_FRAMES = 18;

function positionAt(track: CursorTrack, frame: number): { x: number; y: number } | null {
  const { frames, xs, ys } = track;
  if (!frames.length || frame < frames[0]!) return null;
  let index = 0;
  while (index + 1 < frames.length && frames[index + 1]! <= frame) index += 1;
  const next = index + 1;
  if (next >= frames.length || frames[next] === frames[index]) return { x: xs[index]!, y: ys[index]! };
  const progress = (frame - frames[index]!) / (frames[next]! - frames[index]!);
  return { x: xs[index]! + (xs[next]! - xs[index]!) * progress, y: ys[index]! + (ys[next]! - ys[index]!) * progress };
}

/** The pointer, drawn only at positions the recorder logged, with a ring at each click. */
export const Cursor: React.FC<{ track: CursorTrack; content: Rect; theme: Theme }> = ({ track, content, theme }) => {
  const frame = useCurrentFrame();
  const point = positionAt(track, frame);
  if (!point) return null;
  const x = point.x * content.w;
  const y = point.y * content.h;
  const lastClick = [...track.clickFrames].reverse().find((click) => click <= frame && frame - click < RING_FRAMES);
  const pressed = track.clickFrames.some((click) => Math.abs(frame - click) <= 3);
  const appear = track.entering ? interpolate(frame - track.frames[0]!, [0, 8], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return (
    <>
      {lastClick !== undefined ? (
        <div
          className="absolute rounded-full"
          style={{
            left: x,
            top: y,
            width: 60,
            height: 60,
            transform: `translate(-50%, -50%) scale(${interpolate(frame - lastClick, [0, RING_FRAMES], [0.2, 1])})`,
            border: `3px solid ${theme.accent}`,
            opacity: interpolate(frame - lastClick, [0, RING_FRAMES], [0.9, 0]),
          }}
        />
      ) : null}
      <svg
        className="absolute"
        width={30}
        height={30}
        viewBox="0 0 24 24"
        style={{ left: x - 4, top: y - 2, opacity: appear, transform: `scale(${pressed ? 0.86 : 1})`, transformOrigin: "4px 2px", filter: `drop-shadow(0 2px 4px ${alpha("#000000", 0.4)})` }}
      >
        <path d="M4 2 L4 19 L8.5 14.8 L11.6 21.6 L14.4 20.4 L11.3 13.7 L17.5 13.7 Z" fill="#FFFFFF" stroke="#111114" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};
