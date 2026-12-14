import { spawn } from "node:child_process";
import { readSelection } from "./args";
import { loadStoryboard, printProblems } from "./load";
import { engineModule, run, stagePublic } from "./run";

/** Opens Remotion Studio on every cut and the audit, to scrub pacing before rendering. */
export async function runStudio(args: string[]): Promise<number> {
  const { file, selection } = readSelection(args, { cut: "all", mode: "both" });
  const loaded = loadStoryboard(file, selection);
  if (!printProblems(loaded.problems)) return 1;
  const { publicDir, propsFile, entry } = stagePublic(loaded.dir, loaded.demos);
  console.log("Studio shows the storyboard as it is now; stop it (Ctrl+C) and run studio again after editing the storyboard.");
  const studio = spawn(process.execPath, [engineModule("@remotion", "cli", "remotion-cli.js"), "studio", entry, "--props", propsFile, "--public-dir", publicDir], { cwd: run.dir, stdio: "inherit" });
  return new Promise((resolve) => studio.on("exit", (code) => resolve(code ?? 0)));
}
