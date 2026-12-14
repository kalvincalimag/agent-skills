#!/usr/bin/env node
// Entry point of the demo-recording engine.
// Usage: node <skill>/engine/bin/demo.mjs <setup|check|studio|render|review|voiceover|record-web> [args]
// It installs the engine into the engine home when needed, runs the command from
// a fresh run folder, and removes that folder and everything it started afterwards.
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { createRun, engineHome, finishRun, install, isInstalled, runEnvironment, sweepStaleRuns } from "./run-dir.mjs";

const commands = ["setup", "check", "studio", "render", "review", "voiceover", "record-web"];
const [command, ...args] = process.argv.slice(2);

if (!commands.includes(command)) {
  console.error(`usage: node demo.mjs <${commands.join("|")}> [args]`);
  process.exit(2);
}

const ffmpeg = spawnSync("ffmpeg", ["-hide_banner", "-version"], { stdio: "ignore" });
if (ffmpeg.status !== 0) {
  console.error("ffmpeg and ffprobe must be on PATH (https://ffmpeg.org/download.html)");
  process.exit(2);
}

try {
  sweepStaleRuns();
  if (command === "setup") {
    install({ force: args.includes("--force") });
  } else if (!isInstalled()) {
    console.error("installing the demo engine (first run or after an update)...");
    install();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const run = createRun();
const child = spawn(process.execPath, [path.join(engineHome, "node_modules", "tsx", "dist", "cli.mjs"), path.join(run.dir, "src", "cli", "main.ts"), command, ...args], {
  cwd: run.dir,
  env: runEnvironment(run),
  stdio: "inherit",
});

let finished = false;
const finish = (code) => {
  if (finished) return;
  finished = true;
  try {
    finishRun(run);
  } catch (error) {
    console.error(`could not remove ${run.dir}: ${error instanceof Error ? error.message : error}`);
  }
  process.exit(code);
};

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => finish(130));
}
child.on("exit", (code) => finish(code ?? 1));
child.on("error", (error) => {
  console.error(error.message);
  finish(1);
});
