import { parseArgs } from "node:util";
import type { Resolution } from "../schema";
import type { Selection } from "./load";
import { userPath } from "./run";

/** Reads `<storyboard> [--cut id|all] [--mode showcase|audit|both] [--resolution 540p|1080p|4k] [--concurrency n] [--json]`. */
export function readSelection(args: string[], defaults: Selection): { file: string; selection: Selection; rest: Record<string, string | boolean | undefined> } {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      cut: { type: "string" },
      mode: { type: "string" },
      resolution: { type: "string" },
      concurrency: { type: "string" },
      json: { type: "boolean" },
    },
  });
  const file = positionals[0];
  if (!file) throw new Error("give the storyboard file: <command> storyboard.json");
  const mode = values.mode ?? defaults.mode;
  if (!["showcase", "audit", "both"].includes(mode)) throw new Error(`--mode must be showcase, audit or both, not ${mode}`);
  const resolution = values.resolution;
  if (resolution && !["540p", "1080p", "4k"].includes(resolution)) throw new Error(`--resolution must be 540p, 1080p or 4k, not ${resolution}`);
  return {
    file: userPath(file),
    selection: { cut: values.cut ?? defaults.cut, mode: mode as Selection["mode"], resolution: resolution as Resolution | undefined },
    rest: values,
  };
}
