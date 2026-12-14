// The plain-text timeline `check` prints and `review` saves.
import { secAtFrame } from "../clock";
import { FPS, type ResolvedDemo } from "../model";

const clock = (frames: number) => {
  const sec = frames / FPS;
  return `${Math.floor(sec / 60)}:${(sec % 60).toFixed(1).padStart(4, "0")}`;
};

export function describeTimeline(demo: ResolvedDemo): string {
  const lines = [`${demo.id} (${demo.mode}) ${demo.width}x${demo.height} ${FPS}fps, ${clock(demo.frames)} total, ${demo.frames} frames`];
  lines.push(`  ${clock(0)}  ${(demo.intro.frames / FPS).toFixed(1).padStart(5)}s  intro: ${demo.intro.title}`);
  for (const scene of demo.scenes) {
    const inSec = secAtFrame(scene.segments, 0);
    const outSec = secAtFrame(scene.segments, scene.frames - 1);
    const speeds = scene.speedBadges.map((badge) => ` ×${badge.speed}`).join("");
    lines.push(`  ${clock(scene.from)}  ${(scene.frames / FPS).toFixed(1).padStart(5)}s  ${scene.id} [${scene.chapter}] frames ${scene.from}+${scene.frames}, source ${inSec.toFixed(2)}–${outSec.toFixed(2)}s${speeds}${scene.camera.length ? `, ${scene.camera.filter((move) => move.to.zoom > 1).length} zooms` : ""}${scene.jumpChip ? `, "${scene.jumpChip}"` : ""}`);
    for (const callout of scene.callouts) lines.push(`             callout ${clock(scene.from + callout.from)} "${callout.text}"`);
  }
  lines.push(`  ${clock(demo.outro.from)}  ${(demo.outro.frames / FPS).toFixed(1).padStart(5)}s  outro: ${demo.outro.title}`);
  if (demo.outro.disclosures.length) lines.push(`  disclosures: ${demo.outro.disclosures.join(" | ")}`);
  if (demo.auditBadge) lines.push(`  badge: ${demo.auditBadge}`);
  return lines.join("\n");
}
