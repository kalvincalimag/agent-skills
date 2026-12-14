// Engine install and per-command run folders. Plain Node, no dependencies:
// this file runs before the engine's own packages exist.
//
// Layout under the engine home ($DEMO_ENGINE_HOME or ~/.cache/demo-recording/engine):
//   package.json, package-lock.json, node_modules/, .lock-hash, sfx/
//   runs/<id>/  src/ remotion.config.ts tsconfig.json tmp/ public/m -> storyboard folder, owner.json
// A run folder holds links to the user's folders, so it is only ever removed by
// removeRunDir, which unlinks every link without following it.
import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const engineSource = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const engineHome = path.resolve(process.env.DEMO_ENGINE_HOME || path.join(os.homedir(), ".cache", "demo-recording", "engine"));
const runsRoot = path.join(engineHome, "runs");
const isWindows = process.platform === "win32";
const freshRunMs = 15_000;

export function lockfileHash() {
  const lock = fs.readFileSync(path.join(engineSource, "package-lock.json"));
  const manifest = fs.readFileSync(path.join(engineSource, "package.json"));
  return createHash("sha256").update(manifest).update(lock).digest("hex");
}

export function isInstalled() {
  const stamp = path.join(engineHome, ".lock-hash");
  return fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8").trim() === lockfileHash();
}

function npmCli() {
  const candidates = [
    path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js"),
    path.join(path.dirname(process.execPath), "..", "lib", "node_modules", "npm", "bin", "npm-cli.js"),
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error("cannot find npm next to node; install Node with npm");
  return found;
}

/** Installs the engine's packages into the engine home when the lockfile changed. */
export function install({ force = false } = {}) {
  if (!force && isInstalled()) return false;
  fs.mkdirSync(engineHome, { recursive: true });
  const lockDir = path.join(engineHome, "install.lock");
  try {
    fs.mkdirSync(lockDir);
  } catch {
    throw new Error(`another install is running (remove ${lockDir} if none is)`);
  }
  try {
    const live = listRuns().filter((run) => run.state === "live");
    if (live.length) throw new Error(`a demo command is still running (${live.map((run) => run.id).join(", ")}); stop it first`);
    for (const name of ["package.json", "package-lock.json"]) {
      fs.copyFileSync(path.join(engineSource, name), path.join(engineHome, name));
    }
    const result = spawnSync(process.execPath, [npmCli(), "ci", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: engineHome, stdio: ["ignore", 2, 2] });
    if (result.status !== 0) throw new Error("npm ci failed");
    fs.writeFileSync(path.join(engineHome, ".lock-hash"), lockfileHash());
    return true;
  } finally {
    fs.rmdirSync(lockDir);
  }
}

function copyTree(from, to) {
  fs.cpSync(from, to, { recursive: true, filter: (source) => !source.split(path.sep).includes("node_modules") });
}

/** Creates a run folder with a snapshot of the engine source, so edits to the skill never change a running command. */
export function createRun() {
  const id = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;
  const dir = path.join(runsRoot, id);
  fs.mkdirSync(path.join(dir, "tmp"), { recursive: true });
  copyTree(path.join(engineSource, "src"), path.join(dir, "src"));
  for (const name of ["remotion.config.ts", "tsconfig.json"]) fs.copyFileSync(path.join(engineSource, name), path.join(dir, name));
  fs.writeFileSync(path.join(dir, "owner.json"), JSON.stringify({ pid: process.pid, cwd: process.cwd() }));
  return { id, dir };
}

/** Every process on the machine with its parent and command line. */
function listProcesses() {
  if (isWindows) {
    const script = "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress";
    const result = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const rows = JSON.parse(result.stdout || "[]");
    return (Array.isArray(rows) ? rows : [rows]).map((row) => ({ pid: row.ProcessId, ppid: row.ParentProcessId, command: row.CommandLine || "" }));
  }
  const result = spawnSync("ps", ["-eo", "pid=,ppid=,args="], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return result.stdout.split("\n").filter(Boolean).map((line) => {
    const [, pid, ppid, command] = line.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/) || [];
    return { pid: Number(pid), ppid: Number(ppid), command: command || "" };
  });
}

function killTree(pid) {
  if (isWindows) spawnSync("taskkill", ["/F", "/T", "/PID", String(pid)], { stdio: "ignore" });
  else {
    try { process.kill(pid, "SIGKILL"); } catch { /* already gone */ }
  }
}

/** Kills every process started for this run, including ones whose parent died. */
export function killRunProcesses(id, processes = listProcesses()) {
  const members = processes.filter((proc) => proc.pid !== process.pid && proc.command.includes(id));
  for (const proc of members) killTree(proc.pid);
  return members.length;
}

/** Removes links first, without following them, then the rest of the folder. */
export function removeRunDir(dir) {
  const unlinkLinks = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) {
        if (isWindows) {
          try { fs.rmdirSync(full); } catch { fs.unlinkSync(full); }
        } else fs.unlinkSync(full);
      } else if (stat.isDirectory()) unlinkLinks(full);
    }
  };
  if (!fs.existsSync(dir)) return;
  unlinkLinks(dir);
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/** Classifies every run folder: live (its owner still runs), stale (owner gone), or fresh (just created). */
export function listRuns(processes) {
  if (!fs.existsSync(runsRoot)) return [];
  const ids = fs.readdirSync(runsRoot);
  if (!ids.length) return [];
  const table = processes || listProcesses();
  return ids.map((id) => {
    const dir = path.join(runsRoot, id);
    let owner = null;
    try { owner = JSON.parse(fs.readFileSync(path.join(dir, "owner.json"), "utf8")).pid; } catch { /* half-made run */ }
    const ownerAlive = owner !== null && table.some((proc) => proc.pid === owner && /demo\.mjs/.test(proc.command));
    const age = Date.now() - fs.statSync(dir).mtimeMs;
    const state = ownerAlive ? "live" : age < freshRunMs ? "fresh" : "stale";
    return { id, dir, state };
  });
}

/** Kills and removes runs whose owner is gone. Safe to run at every start. */
export function sweepStaleRuns() {
  const processes = fs.existsSync(runsRoot) && fs.readdirSync(runsRoot).length ? listProcesses() : [];
  let removed = 0;
  for (const run of listRuns(processes)) {
    if (run.state !== "stale") continue;
    killRunProcesses(run.id, processes);
    removeRunDir(run.dir);
    removed += 1;
  }
  return removed;
}

/** Ends a run: kills what it started, then removes its folder. */
export function finishRun(run) {
  killRunProcesses(run.id);
  removeRunDir(run.dir);
}

/** Environment for a run's child processes: temp files stay inside the run folder. */
export function runEnvironment(run) {
  const tmp = path.join(run.dir, "tmp");
  return { ...process.env, TEMP: tmp, TMP: tmp, TMPDIR: tmp, DEMO_CWD: process.cwd(), DEMO_RUN_DIR: run.dir, DEMO_RUN_ID: run.id, DEMO_ENGINE_HOME: engineHome, DEMO_SKILL_DIR: path.dirname(engineSource) };
}
