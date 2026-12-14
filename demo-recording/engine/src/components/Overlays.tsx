// Small status pills: chapter, speed, timer, scene label, time jump, audit badge.
import { interpolate, useCurrentFrame } from "remotion";
import { secAtFrame } from "../clock";
import { FPS, type ResolvedDemo, type ResolvedScene, type Theme } from "../model";
import { alpha, pillStyle } from "./style";

const CHAPTER_FRAMES = Math.round(2.2 * FPS);
const JUMP_FRAMES = 2 * FPS;
const FADE = 10;

const fadeWindow = (local: number, length: number) =>
  interpolate(local, [0, FADE, length - FADE, length], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Pill: React.FC<{ theme: Theme; opacity?: number; children: React.ReactNode }> = ({ theme, opacity = 1, children }) => (
  <div className="flex items-center gap-2 rounded-full px-4 font-semibold whitespace-nowrap" style={{ ...pillStyle(theme), height: 40, fontSize: 19, opacity, fontVariantNumeric: "tabular-nums" }}>
    {children}
  </div>
);

/** Chapter position: shown briefly at each chapter start in showcase, always in audit. */
export const ChapterChips: React.FC<{ demo: ResolvedDemo }> = ({ demo }) => {
  const frame = useCurrentFrame();
  const current = [...demo.chapters].reverse().find((chapter) => chapter.from <= frame);
  if (!current || frame >= demo.outro.from) return null;
  const opacity = demo.mode === "audit" ? 1 : fadeWindow(frame - current.from, CHAPTER_FRAMES);
  if (opacity <= 0) return null;
  return (
    <div className="absolute" style={{ left: 56, top: 44 }}>
      <Pill theme={demo.theme} opacity={opacity}>
        <span style={{ color: demo.theme.muted }}>{current.index} / {current.total}</span>
        <span>{current.name}</span>
      </Pill>
    </div>
  );
};

const FastForward: React.FC<{ color: string }> = ({ color }) => (
  <svg width={18} height={14} viewBox="0 0 18 14"><path d="M0 0 L8 7 L0 14 Z M9 0 L17 7 L9 14 Z" fill={color} /></svg>
);

/** Per-scene pills: timer, speed, honesty label (top right) and a time-jump chip (top centre). */
export const SceneOverlays: React.FC<{ scene: ResolvedScene; demo: ResolvedDemo }> = ({ scene, demo }) => {
  const frame = useCurrentFrame();
  const { theme } = demo;
  const badge = scene.speedBadges.find((item) => frame >= item.from && frame < item.from + item.frames);
  const timer = scene.timerFromSec === null ? null : secAtFrame(scene.segments, frame) - scene.timerFromSec;
  return (
    <>
      <div className="absolute flex flex-col items-end gap-2.5" style={{ right: 56, top: 44 }}>
        {timer !== null ? (
          <Pill theme={theme}>
            {`${Math.floor(timer / 60)}:${(timer % 60).toFixed(1).padStart(4, "0")}`}
          </Pill>
        ) : null}
        {badge ? (
          <Pill theme={theme} opacity={fadeWindow(frame - badge.from, badge.frames)}>
            <FastForward color={theme.accent} />
            {`×${badge.speed}`}
          </Pill>
        ) : null}
        {scene.label ? <Pill theme={theme}><span style={{ color: theme.muted }}>{scene.label}</span></Pill> : null}
        {demo.mode === "audit" && scene.cursor ? <Pill theme={theme}><span style={{ color: theme.muted }}>Pointer drawn</span></Pill> : null}
      </div>
      {scene.jumpChip && frame < JUMP_FRAMES ? (
        <div className="absolute flex justify-center" style={{ left: 0, right: 0, top: 44 }}>
          <Pill theme={theme} opacity={fadeWindow(frame, JUMP_FRAMES)}>{scene.jumpChip}</Pill>
        </div>
      ) : null}
    </>
  );
};

/** The audit cut's persistent statement of what the viewer is watching. */
export const AuditBadge: React.FC<{ text: string; theme: Theme }> = ({ text, theme }) => (
  <div className="absolute flex justify-center" style={{ left: 0, right: 0, bottom: 34 }}>
    <div className="rounded-full px-5 font-medium" style={{ background: alpha(theme.bg, 0.85), color: theme.muted, fontSize: 18, lineHeight: "36px", boxShadow: `inset 0 0 0 1px ${alpha(theme.text, 0.08)}` }}>
      {text}
    </div>
  </div>
);
