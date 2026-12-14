// File formats the engine reads: storyboard.json (version 2) and clicks.json (version 1).
// Parsed once at the CLI boundary; everything downstream trusts these types.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "use a 6-digit hex color such as #8AA4FF");
const seconds = z.number().nonnegative();
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, digits and single hyphens");
const unitBox = z.tuple([z.number(), z.number(), z.number().positive(), z.number().positive()]);

export const resolutions = { "540p": [960, 540], "1080p": [1920, 1080], "4k": [3840, 2160] } as const;
export type Resolution = keyof typeof resolutions;

const source = z.strictObject({
  file: z.string().min(1),
  clicks: z.string().min(1).optional(),
  frame: z.enum(["browser", "window", "none"]).default("browser"),
  title: z.string().max(40).optional(),
  offset: z.number().default(0),
});

const layout = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("single") }),
  z.strictObject({ type: z.literal("pip"), inset: id, corner: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]).default("bottom-right") }),
  z.strictObject({ type: z.literal("split"), with: id, side: z.enum(["left", "right"]).default("left"), ratio: z.number().min(0.25).max(0.75).default(0.5) }),
]);

const callout = z.union([
  z.strictObject({ text: z.string(), at: seconds }),
  z.strictObject({ text: z.string(), click: z.string().min(1) }),
  z.strictObject({ text: z.string(), word: z.string().min(1), nth: z.number().int().positive().default(1) }),
]);

const zoom = z.union([
  z.literal("auto"),
  z.literal("off"),
  z.array(z.strictObject({ at: seconds, until: seconds, box: unitBox })),
]);

const scene = z.strictObject({
  id,
  chapter: z.string().min(1).max(40),
  source: id,
  in: seconds,
  out: seconds,
  layout: layout.default({ type: "single" }),
  zoom: zoom.default("auto"),
  ramps: z.array(z.strictObject({ from: seconds, to: seconds, speed: z.number().gt(1).max(64) })).default([]),
  callouts: z.array(callout).default([]),
  timer: z.boolean().default(false),
  label: z.string().min(1).max(32).optional(),
  voiceover: z.string().min(1).optional(),
});

export const storyboardSchema = z.strictObject({
  version: z.literal(2, { error: "this engine reads storyboard version 2; see storyboard.md to move a version 1 file" }),
  title: z.string().min(1).max(60),
  subtitle: z.string().min(1).max(80).optional(),
  theme: z.strictObject({
    brandName: z.string().max(40).optional(),
    accentColor: hex.optional(),
    bgColor: hex.optional(),
    surfaceColor: hex.optional(),
    fontFamily: z.string().min(1).optional(),
    fontPath: z.string().min(1).optional(),
    logoPath: z.string().min(1).optional(),
  }).default({}),
  output: z.strictObject({
    dir: z.string().min(1).default("out"),
    resolution: z.enum(["540p", "1080p", "4k"]).default("1080p"),
  }).default({ dir: "out", resolution: "1080p" }),
  sources: z.record(id, source).refine((value) => Object.keys(value).length > 0, "add at least one source"),
  scenes: z.array(scene).min(1),
  cuts: z.array(z.strictObject({
    id: id.refine((value) => value !== "audit", "\"audit\" is the name of the audit composition"),
    scenes: z.array(id).min(1),
    target: z.tuple([seconds, seconds]).optional(),
  })).min(1),
  end: z.strictObject({ title: z.string().min(1).max(60), recap: z.string().min(1).max(90).optional() }),
  disclosures: z.array(z.string().min(1).max(60)).default([]),
  audio: z.strictObject({
    sfx: z.boolean().default(false),
    bed: z.string().min(1).optional(),
    bedVolume: z.number().min(0).max(0.5).default(0.08),
  }).default({ sfx: false, bedVolume: 0.08 }),
});

export const clicksSchema = z.strictObject({
  version: z.literal(1),
  viewport: z.strictObject({ width: z.number().positive(), height: z.number().positive() }),
  scale: z.number().positive(),
  scripted: z.boolean().default(false),
  events: z.array(z.strictObject({
    t: seconds,
    x: z.number(),
    y: z.number(),
    box: unitBox.optional(),
    label: z.string().optional(),
    kind: z.enum(["click", "type", "move"]).default("click"),
  })),
});

export type Storyboard = z.infer<typeof storyboardSchema>;
export type StoryboardScene = Storyboard["scenes"][number];
export type StoryboardSource = Storyboard["sources"][string];
export type Cut = Storyboard["cuts"][number];
export type Clicks = z.infer<typeof clicksSchema>;
export type ClickEvent = Clicks["events"][number];

/** Turns a zod error into one line per problem, with the JSON path. */
export function describeIssues(error: z.ZodError, file: string): string[] {
  return error.issues.map((issue) => `${file}: ${issue.path.length ? issue.path.join(".") : "(root)"}: ${issue.message}`);
}
