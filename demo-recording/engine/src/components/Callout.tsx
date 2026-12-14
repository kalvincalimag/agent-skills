import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { toScreen, type StageTransform } from "../camera";
import { DESIGN_HEIGHT, DESIGN_WIDTH, type Callout, type Rect, type Theme } from "../model";
import { pillStyle } from "./style";

const PILL_HEIGHT = 56;
const GAP = 18;
const EDGE = 220;

function placement(callout: Callout, content: Rect, transform: StageTransform): { x: number; y: number } {
  if (!callout.target) return { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT - 112 };
  const { target } = callout;
  const topLeft = toScreen(transform, content.x + target.x * content.w, content.y + target.y * content.h);
  const bottomRight = toScreen(transform, content.x + (target.x + target.w) * content.w, content.y + (target.y + target.h) * content.h);
  const x = Math.min(DESIGN_WIDTH - EDGE, Math.max(EDGE, (topLeft.x + bottomRight.x) / 2));
  const below = bottomRight.y + GAP;
  return { x, y: below + PILL_HEIGHT < DESIGN_HEIGHT - 40 ? below : Math.max(40, topLeft.y - GAP - PILL_HEIGHT) };
}

const CalloutPill: React.FC<{ callout: Callout; content: Rect; transform: StageTransform; theme: Theme }> = ({ callout, content, transform, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - callout.from;
  if (local < 0 || local >= callout.frames) return null;
  const enter = spring({ frame: local, fps, config: { damping: 18, stiffness: 160 } });
  const exit = interpolate(local, [callout.frames - 10, callout.frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { x, y } = placement(callout, content, transform);
  return (
    <div
      className="absolute flex items-center gap-3 rounded-full px-6 font-semibold tracking-tight whitespace-nowrap"
      style={{ ...pillStyle(theme), left: x, top: y, height: PILL_HEIGHT, fontSize: 26, opacity: Math.min(enter, exit), transform: `translate(-50%, ${(1 - enter) * 10 + (1 - exit) * 6}px) scale(${0.94 + 0.06 * enter})` }}
    >
      <span className="block rounded-full" style={{ width: 9, height: 9, background: theme.accent }} />
      {callout.text}
    </div>
  );
};

/** Short floating labels; at most one shows at a time (check enforces it). */
export const Callouts: React.FC<{ callouts: Callout[]; content: Rect; transform: StageTransform; theme: Theme }> = ({ callouts, ...rest }) => (
  <>
    {callouts.map((callout) => (
      <CalloutPill key={callout.from} callout={callout} {...rest} />
    ))}
  </>
);
