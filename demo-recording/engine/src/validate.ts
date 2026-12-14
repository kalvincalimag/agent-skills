// Checks that need the whole storyboard and the probed files, before any composition is resolved.
import { easeSeconds } from "./clock";
import type { Clicks, Storyboard } from "./schema";
import { wordCount, type Probe, type Problem } from "./timeline";

const playableCodecs = new Set(["h264", "hevc", "vp8", "vp9", "prores"]);

export function validateStoryboard(storyboard: Storyboard, probes: Record<string, Probe>, clicks: Record<string, Clicks | null>): Problem[] {
  const problems: Problem[] = [];
  const error = (message: string) => problems.push({ level: "error", message });
  const warn = (message: string) => problems.push({ level: "warning", message });

  for (const [id, probe] of Object.entries(probes)) {
    const file = storyboard.sources[id]!.file;
    if (!playableCodecs.has(probe.codec)) {
      error(`source ${id}: codec ${probe.codec} is not supported; convert it: ffmpeg -i "${file}" -c:v libx264 -crf 16 -pix_fmt yuv420p -fps_mode cfr -r 60 out.mp4`);
    } else if (probe.variableRate) {
      warn(`source ${id}: variable frame rate, so frames may land a little off; convert it: ffmpeg -i "${file}" -c:v libx264 -crf 16 -pix_fmt yuv420p -fps_mode cfr -r 60 out.mp4`);
    }
  }

  const sceneIds = new Set<string>();
  for (const scene of storyboard.scenes) {
    const where = `scene ${scene.id}`;
    if (sceneIds.has(scene.id)) error(`${where}: id is used twice`);
    sceneIds.add(scene.id);
    const panelSources = [scene.source, ...(scene.layout.type === "pip" ? [scene.layout.inset] : scene.layout.type === "split" ? [scene.layout.with] : [])];
    if (scene.out <= scene.in) error(`${where}: out (${scene.out}) must be after in (${scene.in})`);
    for (const sourceId of panelSources) {
      const source = storyboard.sources[sourceId];
      if (!source) {
        error(`${where}: unknown source "${sourceId}"`);
        continue;
      }
      const probe = probes[sourceId];
      if (!probe) continue;
      const start = source.offset;
      const end = source.offset + probe.durationSec;
      if (scene.in < start - 1e-6 || scene.out > end + 1e-6) {
        error(`${where}: ${scene.in}–${scene.out}s is outside source ${sourceId}, which covers ${start.toFixed(2)}–${end.toFixed(2)}s on the shared clock`);
      }
    }
    if (new Set(panelSources).size !== panelSources.length) error(`${where}: a layout cannot show the same source twice`);

    const ramps = [...scene.ramps].sort((a, b) => a.from - b.from);
    ramps.forEach((ramp, index) => {
      if (ramp.to <= ramp.from) error(`${where}: ramp ${ramp.from}–${ramp.to}s ends before it starts`);
      if (ramp.from < scene.in || ramp.to > scene.out) error(`${where}: ramp ${ramp.from}–${ramp.to}s is outside the scene`);
      const minimum = 2 * easeSeconds(ramp.speed) + 0.1;
      if (ramp.to - ramp.from < minimum) error(`${where}: ramp ${ramp.from}–${ramp.to}s is too short for ×${ramp.speed}; make it at least ${minimum.toFixed(1)}s`);
      const next = ramps[index + 1];
      if (next && next.from < ramp.to) error(`${where}: ramps ${ramp.from}–${ramp.to}s and ${next.from}–${next.to}s overlap`);
    });

    for (const callout of scene.callouts) {
      const words = wordCount(callout.text);
      if (words < 2 || words > 6) error(`${where}: callout "${callout.text}" has ${words} words; use 2 to 6`);
      if (callout.text.length > 32) error(`${where}: callout "${callout.text}" is ${callout.text.length} characters; keep it to 32`);
      if ("click" in callout && !clicks[scene.source]) error(`${where}: callout "${callout.text}" anchors to a click, but source ${scene.source} has no clicks file`);
      if ("word" in callout && !scene.voiceover) error(`${where}: callout "${callout.text}" anchors to a voice-over word, but the scene has no voiceover line`);
    }
    if (Array.isArray(scene.zoom)) {
      for (const window of scene.zoom) {
        if (window.until <= window.at) error(`${where}: zoom window ${window.at}–${window.until}s ends before it starts`);
        if (window.at < scene.in || window.until > scene.out) error(`${where}: zoom window ${window.at}–${window.until}s is outside the scene`);
      }
    }
  }

  const cutIds = new Set<string>();
  for (const cut of storyboard.cuts) {
    if (cutIds.has(cut.id)) error(`cut ${cut.id}: id is used twice`);
    cutIds.add(cut.id);
    for (const id of cut.scenes) if (!sceneIds.has(id)) error(`cut ${cut.id}: unknown scene "${id}"`);
    if (cut.target && cut.target[1] < cut.target[0]) error(`cut ${cut.id}: target ${cut.target[0]}–${cut.target[1]}s is reversed`);
  }
  return problems;
}
