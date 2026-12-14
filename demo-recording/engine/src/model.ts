// The resolved demo: everything a composition draws, computed ahead of time by
// timeline.ts. Frames are composition frames at FPS. Positions are in the 1920x1080
// design space; components scale the whole design to the output size.

export const FPS = 60;
export const DESIGN_WIDTH = 1920;
export const DESIGN_HEIGHT = 1080;

export type Mode = "showcase" | "audit";
export type FrameStyle = "browser" | "window" | "none";

export type Rect = { x: number; y: number; w: number; h: number };

/** A stretch of a scene where shared-clock time advances at one speed, or frame by frame during a speed change. */
export type Segment =
  | { kind: "steady"; from: number; frames: number; startSec: number; speed: number }
  | { kind: "eased"; from: number; secs: number[] };

export type View = { zoom: number; cx: number; cy: number };

/** A camera transition that starts at `frame` and springs from `from` to `to`. cx/cy are 0..1 of the primary source. */
export type CameraMove = { frame: number; from: View; to: View };

/** Recorded pointer positions (0..1 of the primary source) at scene frames, and the frames of clicks. */
/** The drawn pointer at its recorded positions; `entering` when it first appears in this scene rather than carrying over from before it. */
export type CursorTrack = { frames: number[]; xs: number[]; ys: number[]; clickFrames: number[]; entering: boolean };

export type Panel = {
  sourceId: string;
  src: string;
  offsetSec: number;
  lastFrame: number;
  frame: FrameStyle;
  title: string | null;
  /** Where the source's pixels sit, in design space. */
  content: Rect;
  bar: number;
};

export type Callout = { from: number; frames: number; text: string; target: Rect | null };

export type ResolvedScene = {
  id: string;
  chapter: string;
  from: number;
  frames: number;
  fadeIn: number;
  segments: Segment[];
  panels: Panel[];
  camera: CameraMove[];
  cursor: CursorTrack | null;
  callouts: Callout[];
  speedBadges: { from: number; frames: number; speed: number }[];
  timerFromSec: number | null;
  label: string | null;
  jumpChip: string | null;
  voice: { src: string } | null;
  clickSounds: number[];
  whooshSounds: number[];
};

export type Theme = {
  brandName: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  fontFamily: string;
  fontSrc: string | null;
  logoSrc: string | null;
};

export type ResolvedDemo = {
  id: string;
  mode: Mode;
  width: number;
  height: number;
  frames: number;
  theme: Theme;
  intro: { frames: number; title: string; subtitle: string | null; note: string | null; disclosures: string[] };
  outro: { from: number; frames: number; title: string; recap: string | null; disclosures: string[] };
  scenes: ResolvedScene[];
  chapters: { from: number; index: number; total: number; name: string }[];
  auditBadge: string | null;
  sfx: boolean;
  bed: { src: string; volume: number } | null;
};

export type DemoProps = { demo: ResolvedDemo };
