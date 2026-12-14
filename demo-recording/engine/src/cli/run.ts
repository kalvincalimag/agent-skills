// The run folder this command executes in, and the files it stages for Remotion.
import fs from "node:fs";
import path from "node:path";
import type { ResolvedDemo } from "../model";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set; start commands with bin/demo.mjs`);
  return value;
}

export const run = {
  cwd: required("DEMO_CWD"),
  dir: required("DEMO_RUN_DIR"),
  id: required("DEMO_RUN_ID"),
  engineHome: required("DEMO_ENGINE_HOME"),
};

/** A path the user typed, relative to where they ran the command. */
export const userPath = (value: string) => path.resolve(run.cwd, value);

export const engineModule = (...parts: string[]) => path.join(run.engineHome, "node_modules", ...parts);

/**
 * Builds the run's public folder: `m` links to the storyboard folder (a junction on
 * Windows, so Remotion's bundler recreates the link instead of copying the clips), and
 * `sfx` holds the generated sound effects. Writes the resolved props next to it.
 */
export function stagePublic(storyboardDir: string, demos: ResolvedDemo[]): { publicDir: string; propsFile: string; entry: string } {
  const publicDir = path.join(run.dir, "public");
  fs.mkdirSync(publicDir, { recursive: true });
  const link = path.join(publicDir, "m");
  if (!fs.existsSync(link)) fs.symlinkSync(storyboardDir, link, "junction");
  const sfxSource = path.join(run.engineHome, "sfx");
  if (fs.existsSync(sfxSource)) fs.cpSync(sfxSource, path.join(publicDir, "sfx"), { recursive: true });
  const propsFile = path.join(run.dir, "props.json");
  fs.writeFileSync(propsFile, JSON.stringify({ demos }));
  return { publicDir, propsFile, entry: path.join(run.dir, "src", "index.ts") };
}
