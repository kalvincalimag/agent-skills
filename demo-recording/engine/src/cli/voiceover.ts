// Opt-in voice-over: one ElevenLabs clip per scene that has a `voiceover` line.
import fs from "node:fs";
import path from "node:path";
import { ELEVENLABS_MODEL, synthesize } from "../audio/elevenlabs";
import { readSelection } from "./args";
import { loadStoryboard, printProblems, readVoiceStamp, sha256, voicePaths, type VoiceStamp } from "./load";

export async function runVoiceover(args: string[]): Promise<number> {
  const { file } = readSelection(args, { cut: "all", mode: "showcase" });
  const loaded = loadStoryboard(file, { cut: "all", mode: "showcase" });
  if (!loaded.storyboard) return printProblems(loaded.problems) ? 0 : 1;
  const lines = loaded.storyboard.scenes.filter((scene) => scene.voiceover);
  if (!lines.length) {
    console.log("no scene has a voiceover line; nothing to do");
    return 0;
  }
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) {
    console.log("no TTS key: visual-only. Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID to make voice-over clips, or put your own audio/vo/<scene id>.mp3 files in place.");
    return 0;
  }
  for (const scene of lines) {
    const files = voicePaths(loaded.dir, scene.id);
    const request = sha256(`${ELEVENLABS_MODEL}\n${voiceId}\n${scene.voiceover}`);
    const existing = readVoiceStamp(files);
    if (fs.existsSync(files.audio) && !existing) {
      console.log(`${scene.id}: ${path.relative(loaded.dir, files.audio)} is a person's own recording; kept`);
      continue;
    }
    if (existing?.request === request) {
      console.log(`${scene.id}: unchanged, kept`);
      continue;
    }
    const speech = await synthesize(scene.voiceover!, apiKey, voiceId);
    fs.mkdirSync(path.dirname(files.audio), { recursive: true });
    fs.writeFileSync(files.audio, speech.audio);
    fs.writeFileSync(files.words, JSON.stringify({ words: speech.words }, null, 2));
    const stamp: VoiceStamp = { request, audio: sha256(speech.audio) };
    fs.writeFileSync(files.stamp, JSON.stringify(stamp));
    console.log(`${scene.id}: ${speech.words.length} words`);
  }
  return 0;
}
