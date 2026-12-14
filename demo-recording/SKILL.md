---
name: demo-recording
description: "Use when making a demo video or screen recording for other people to watch, for any project: a product walkthrough, a launch or landing-page clip, a recorded proof that a change works end to end, a clip for a pull request, or a re-edit of raw screen captures. Makes two kinds from one capture: a polished showcase (a 60-90 s hero cut and 2-3 min walkthroughs, with framed windows on a calm canvas, a camera that eases toward each click, short callouts, chapters and marked speed-ups) and a continuous audit that shows everything, labelled as such. Includes a Remotion engine that renders a storyboard at 1080p60 or 4K, a web recorder that logs every click, a desktop capture guide, contact sheets, cut strips and a secrets scan for a frame-by-frame review. Voice-over only when the user asks. Not for proving a change works without a recording, which is `verify`."
---

# Demo recording

## Purpose

A demo is watched later, often muted, by someone who was not there when it was made. This skill makes a video that explains itself and looks like a product company made it.

Clarity is the floor. A person who has never seen the product watches the video once without sound. Afterwards they can say what happened in each chapter and who did it. If they would need to ask, something is missing.

Polish is the ceiling. Once the video is clear, make it calm and exact: the real app in a clean frame, the camera moving to where the action is, and nothing on screen that the picture already says.

## Two modes from one capture

- **Showcase** is for people deciding whether they care: a launch post, a landing page, a stakeholder update, a pull request. Make a hero cut of 60 to 90 seconds, and walkthrough cuts of 2 to 3 minutes when the flow needs more. A cut may skip time and speed up waits, and it marks every skip and speed-up.
- **Audit** is for people checking that it really works: a reviewer, QA, a client sign-off. It plays one stretch of the recording without a cut, from the first scene's start to the last scene's end. It never zooms. Waits may be sped up, and each one is marked.

Both come from the same storyboard and the same recordings. Make an audit too whenever the video is evidence, not only a pitch.

## What each mode looks like

A showcase cut:

1. An intro card: the logo or brand name, a title in the viewer's words ("Publishing a game", not "Upload pipeline v2"), and an optional subtitle.
2. The scenes. The recording sits in a neutral browser or window frame on the theme's canvas. Before each click the camera eases toward it, and after a pause it eases back out. When the chapter changes, a chip such as `2/4 Upload it` shows for two seconds. A short callout appears only where the picture needs one. During a speed-up a `×8` badge shows, and a timer can show how long the wait really took. A jump in time shows a chip such as `12 min later`.
3. An outro card: the end title, a one-line recap, and the disclosures.

The audit uses the same frame and canvas. The chapter chip stays on screen, a badge reads `Continuous capture · 0:03–1:28 of 1:31`, and it has no callouts and no voice-over.

## Less is more

- Add text only where zoom and the visible state don't already explain. A click that opens a dialog needs no callout, because the dialog explains it. A result whose meaning is not visible needs one: "Shared with the whole team".
- Keep a callout to 2 to 6 words, and show one at a time. `check` refuses longer callouts and overlapping ones.
- Use 3 to 7 chapters in a cut, each named as a short action: "Build it", "Upload it", "Review it". Chapters replace step cards and caption bands; there are no caption bands.
- Cut dead time, and speed up waits.
- Use one theme for every video of one product. The default is neutral dark. A brand's accent colour goes on the pointer's click ring, the chips and the callout dot, nowhere else.
- Leave sound effects off unless the user wants them.

## Voice-over is opt-in

Add voice-over only when the user asks for it, or says yes when you ask. Do not put it in a plan by default. Use free options only: the user's own recorded voice, or the ElevenLabs free tier for non-commercial videos. `audio.md` has the steps and the free tier's limits.

## Honesty rules

A viewer trusts a demo as far as it admits what was staged.

- **Record the real thing.** Use the real product, real windows, and commands that run live. Do not draw a terminal or mock a screen. The window frame is a neutral shell; it never draws app content such as an address, tabs or menus.
- **Say what a script did.** When `record-web` drives the page, its click log says so, and the engine adds "Input scripted; pointer drawn from recorded moves" to the intro and the outro. The pointer is drawn only where the recording logged it. Desktop recordings show the real pointer.
- **Say what is sped up.** Every ramp shows its `×N` badge, and the outro says "Sped up where marked".
- **Say what is skipped.** When a cut leaves out more than half a second between scenes, the outro says "Edited for length". If the demo leaves out work a real user does, say so in `disclosures`: "Setup took a day; this video skips it".
- **Say what is test data.** Name test accounts, sample data and placeholder art with a scene `label` or in `disclosures`.
- **Use "continuous capture" for the audit.** Never call it "unedited" or "raw", because a sped-up wait is still an edit.

## Footage rules

- **Record one continuous session per flow.** Cut it into scenes in the storyboard. A wrong click means a new take, not a hidden cut.
- **Hold on the result.** Pause after each action long enough to read the result, and end a scene after its result is readable.
- **Explain commands inside the terminal.** Before each command, type a comment line that says in plain words what it does. Type at a pace a viewer can follow, in a cleared window with a large font.
- **Keep the window clean.** Close other tabs. Hide bookmarks, notifications, and anything personal. Use one window size and one theme for the whole session.
- **Keep secrets off screen.** Set keys and passwords before recording starts. Never type or print them during a take. `record-web` refuses to type text that looks like a key.
- **Do not rely on sound.** Every fact is in the picture or in a label.

## How to make one

Every command runs as `node <this skill>/engine/bin/demo.mjs <command>`. Paths are relative to the current folder.

1. **Write the storyboard first.** List the chapters and scenes, and the few callouts the picture needs, before recording anything. Read the chapter names top to bottom: they should tell the story. `storyboard.md` describes the file.
2. **Do a dry run.** Walk the whole flow once without recording. Find every button, wait and error now.
3. **Capture.** Use `record-web` for a browser, or capture the window at 60 fps for an editor, terminal or native app. `capture.md` has both tracks.
4. **Check.** Watch the recording, set each scene's `in` and `out`, then run `check storyboard.json`. It validates everything and prints each video's timeline. Fix what it reports.
5. **Preview.** `studio storyboard.json` opens Remotion Studio, where you can scrub the pacing of every cut and the audit before rendering.
6. **Render.** `render storyboard.json` renders every cut. Add `--mode audit` for the audit, `--mode both` for both, `--cut hero` for one cut, and `--resolution 540p` for a quick draft or `4k`.
7. **Review.** `render` writes `out/review/<video>/`: contact sheets, a strip of four frames around every cut, a `pii/` folder of frames to scan for secrets, and `timeline.txt`. Go through the checklist below, fix the storyboard or record again, and render again. `review storyboard.json` rebuilds these files without rendering.
8. **Hand it over.** Give the path of each video, its length, and one line per chapter. Say what was scripted, skipped or sped up. Leave one copy where the user keeps their videos. If the tool you send files with has a size limit, encode a smaller copy just to send, then delete it, so the user isn't left wondering which of two copies is the real one.

Rendering at 1080p60 takes about six to eight times the video's length on a laptop and up to 7 GB of memory. For a long video, run `render` as a detached process that writes a log, and read the log, so the render survives if the agent's own shell is stopped. `--concurrency 2` uses less memory and takes longer.

## Review checklist

Read every file in `review/`, then play each video once from start to finish. Check four things.

**1. Polish, and less is more**
- Does every callout say something the picture does not? Remove the rest.
- Does the camera arrive before each click and leave after it, without jitter or a zoom into empty space?
- Is all text readable at the size the viewer will watch, and does the theme match across every video?

**2. A cold viewer on mute**
- Do the chapter names alone tell the story, in order?
- Is the point of every scene visible without sound?
- Would the test in Purpose pass for someone who has never seen the product?

**3. Product truth and pacing**
- Is it the real product, with test data named as test data?
- Is every speed-up badged and every skip disclosed? Is the audit really continuous?
- Does any scene freeze, go blank, or cut off mid-action? The cut strips show both sides of every cut.
- Does each scene end after its result is readable? Is each cut close to its target length?

**4. Secrets and personal data. This blocks hand-over.**
- Open every frame in `pii/`. Look for keys, tokens, passwords, email addresses, names, addresses, customer data, notifications, and windows that don't belong to the demo.
- If anything shows, record again or cut that stretch out. Do not hand over a video that shows one, and do not blur it without telling the user.

## The engine

- The engine installs once, on first use, into `$HOME/.cache/demo-recording/engine` (about 0.6 GB; set `DEMO_ENGINE_HOME` to move it). `setup` installs it ahead of time. Each command works in its own folder there and removes it afterwards; the next command also removes one left by a crash.
- It needs Node 20 or later, and ffmpeg 8 or later with ffprobe on the PATH. `record-web` needs Chrome or Edge.
- It renders with Remotion, which is free for individuals and for companies of up to 3 people. Other company use needs a Remotion Company License. Before using it for work at a larger company, tell the user.
- It reads the recordings and never changes them. It writes only to the storyboard's `output.dir`, and `voiceover` writes only to `audio/vo/`.
- `tests/test-engine.sh` runs its tests, in about five minutes.

Read `storyboard.md` for the file format, `capture.md` for recording, and `audio.md` for voice-over, sound effects and music.
