import { readSelection } from "./args";
import { loadStoryboard, printProblems } from "./load";
import { describeTimeline } from "./report";

/** Validates a storyboard and prints the timeline of every composition, or with --json the resolved compositions. */
export async function runCheck(args: string[]): Promise<number> {
  const { file, selection, rest } = readSelection(args, { cut: "all", mode: "both" });
  const loaded = loadStoryboard(file, selection);
  const ok = !loaded.problems.some((problem) => problem.level === "error");
  if (rest.json) {
    console.log(JSON.stringify({ ok, problems: loaded.problems, demos: loaded.demos }));
    return ok ? 0 : 1;
  }
  for (const demo of loaded.demos) console.log(`${describeTimeline(demo)}\n`);
  printProblems(loaded.problems);
  console.log(ok ? "storyboard ok" : "storyboard has errors");
  return ok ? 0 : 1;
}
