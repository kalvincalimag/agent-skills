# Audio

A demo must work muted. Sound is an extra layer, and every video is silent unless the storyboard turns sound on.

## Voice-over: only when the user wants it

Do not add voice-over on your own initiative, and do not put it in a demo plan. Add it only when the user asks for it, or says yes when you ask. A scene's `voiceover` line is the script, and `check` ignores it until a voice clip exists.

There are two free ways to get the clips. Paid plans are not part of this skill.

**The user's own voice.** Record one clip per scene and save it as `audio/vo/<scene id>.mp3` beside the storyboard. This costs nothing and has no licence limits. To anchor a callout to a spoken word, add `audio/vo/<scene id>.words.json` with `{"words": [{"text": "Upload", "start": 1.2, "end": 1.6}]}`, the times in seconds from the clip's start.

**ElevenLabs free tier.** Set `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` (one of the default voices), then run:

```
node <this skill>/engine/bin/demo.mjs voiceover storyboard.json
```

It writes `audio/vo/<scene id>.mp3`, `.words.json` and `.source` for every scene with a `voiceover` line. It sends a scene again only when its line, the voice or the model changed, and it never overwrites a clip it did not make. Without a key it says so and exits, and the video stays silent.

Before using the free tier, tell the user its limits:

- 10,000 credits a month, about 10 minutes of speech. Unused credits do not carry over.
- Free-tier audio is for non-commercial use only and must credit ElevenLabs. A demo for a company's product, a launch or a client is commercial use, so offer the user's own voice for those instead.
- The outro card says "Voice: ElevenLabs (AI)" whenever a cut uses a clip that `voiceover` made. A person's own recording is not labelled.

Check the current terms at elevenlabs.io/pricing before relying on these numbers.

## What a voice clip does to the video

- The scene holds its last frame until the line has finished, plus 0.4 s.
- The music bed, if there is one, drops to about a third of its volume while someone speaks.
- Voice-over plays in showcase cuts only. The audit stays silent.
- Write one short sentence per scene that says what the picture cannot. A voice-over that reads out what the viewer sees fails the same test a redundant callout fails.

## Sound effects and music

- `"audio": {"sfx": true}` adds a soft click on each logged click and a whoosh on each zoom and scene change. `setup` generates both sounds with ffmpeg, so no sound file ships with the skill. Leave them off unless the user wants them.
- `"audio": {"bed": "audio/music.mp3", "bedVolume": 0.08}` loops a music bed under the whole video. Use only music the user has the rights to.
- When a video has any sound, `render` normalizes it to -16 LUFS, a common level for web video.
