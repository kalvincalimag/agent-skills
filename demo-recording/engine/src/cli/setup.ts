import { ensureBrowser } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { runFfmpeg } from "./ffmpeg";
import { run } from "./run";

/** Generates the two sound effects from ffmpeg's own sources, so no audio file ships with the skill. */
function generateSoundEffects(): void {
  const folder = path.join(run.engineHome, "sfx");
  fs.mkdirSync(folder, { recursive: true });
  runFfmpeg(["-f", "lavfi", "-i", "aevalsrc=0.8*exp(-t*70)*sin(2*PI*1900*t)+0.35*exp(-t*160)*(random(0)*2-1):s=48000:d=0.09", "-af", "highpass=f=700,afade=t=out:st=0.05:d=0.04", path.join(folder, "click.wav")], "generating the click sound");
  runFfmpeg(["-f", "lavfi", "-i", "anoisesrc=c=pink:a=0.6:d=0.5:r=48000", "-af", "bandpass=f=1400:width_type=o:w=1.6,afade=t=in:d=0.22,afade=t=out:st=0.24:d=0.26", path.join(folder, "whoosh.wav")], "generating the whoosh sound");
}

export async function runSetup(): Promise<number> {
  generateSoundEffects();
  await ensureBrowser();
  console.log(`engine ready in ${run.engineHome}`);
  console.log("Remotion is free for individuals and companies of up to 3 people; other company use needs a Remotion Company License: https://www.remotion.dev/license");
  return 0;
}
