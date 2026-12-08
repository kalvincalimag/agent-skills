---
name: demo-recording
description: "Use when making a demo video or screen recording for other people to watch: a walkthrough of a product flow, a recorded proof that a change works end to end, a clip for a pull request, or a re-edit of raw screen captures. Makes a video a viewer understands muted, with nobody there to explain it: a title card, numbered steps with a card before each, a plain caption under every shot, real windows, and honest labels for anything scripted, skipped, or sped up. Includes a script that builds the video from a storyboard and writes contact sheets for a frame-by-frame review. Not for proving a change works without a recording, which is `verify`."
---

# Demo recording

## Purpose

A demo is watched later, muted, by someone who was not there when it was made. This skill makes the video explain itself, so no viewer has to guess what a shot shows, who is acting, or how far along the flow is.

Apply one test to the finished video. A person who has never seen the product watches it once without sound. Afterwards they can say what happened in each step and who did it. If they would need to ask, a label is missing.

## What the video looks like

Every demo has the same four parts, on one dark background, at one size.

1. **A title card.** One line that names what the video shows, in the viewer's words: "Publishing a game", not "Upload pipeline v2 demo".
2. **A card before each step.** It shows `STEP 2 OF 5`, the step's name, and up to three short lines of context.
3. **The shots of that step.** The footage sits in the top of the frame. A band under it shows `STEP 2 OF 5` and a one-line caption. The band never covers the footage.
4. **An end card.** It says the flow is complete and lists the steps in one line: "Built, uploaded, reviewed, approved, live and played".

`scripts/build_demo.py` draws all four from a storyboard file, so the layout stays the same from the first frame to the last.

## Label rules

- **Label every second.** No shot appears without a caption, and no step starts without its card. The build script refuses a shot that has no caption.
- **Show the position.** `STEP n OF N` stays on screen during every shot. The viewer always knows where they are and how much is left.
- **Use three to seven steps.** Name each step as a short action: "Build the game", "Upload it", "Review it", "Approve it", "Play it". Fewer than three is one shot with a caption. More than seven means two videos.
- **Use the card for what the picture cannot show.** Say who is acting and where: "As the studio, on the website". Add a fact the viewer needs before the footage starts: "The kit is private. Each studio gets a read-only key."
- **Write each caption as one plain sentence about now.** Say what is happening or what to look at: "Create the game and name it", "The game shows in the lobby". Change the caption when the action changes. Keep a caption while the same action continues.
- **Say the result, not the click.** "The site checks the files automatically" tells the viewer more than "Click Upload".
- **Use the viewer's words.** Write "game screen", not "frontend bundle". If the audience is technical, use their everyday terms and still explain names that belong to this project.
- **Name the role when it changes.** When a different person takes over, start a new step, and say on its card who acts now.
- **Label an alternative path as one.** A second way to do an earlier step gets a named label such as `ANOTHER WAY` in place of a step number, so it does not read as a later step.

## Honesty rules

A viewer trusts a demo as far as it admits what was staged.

- **Record the real thing.** Use the real product, real windows, and commands that run live. Do not draw a terminal or mock a screen. If a window is real, a caption can say so: "A real terminal window, commands run live".
- **Say what a script did.** If a script picks a file, fills a form, or types the commands, the caption says it: "Upload the files (a script picks them here)".
- **Say what is skipped.** If the demo leaves out work a real user does, say so on a card or in the footage: "A studio spends days here. This demo skips that to show the whole flow."
- **Say what is sped up.** Cut dead waiting, or speed it up. The build script adds `SPED UP ×25` to the band of any shot with a `speed` above 1.
- **Say what is test data.** Name play money, placeholder art, and test accounts when they appear.

## Footage rules

- **One action per shot.** Record each action as its own clip. Short clips are easy to caption, trim, and record again.
- **Hold on the result.** After an action, keep the result on screen long enough to read. The build script holds the last frame of a shot until its caption has had time to be read. Set `hold` on a shot when the result needs longer.
- **Explain commands inside the terminal.** Before each command, type a comment line that says in plain words what the command does. Type at a pace a viewer can follow. Start from a cleared window with a large font.
- **Keep the window clean.** Close other tabs. Hide bookmarks, notifications, and anything personal. Use one window size and one theme for the whole video.
- **Show the pointer's actions.** Turn on click markers and typed-text labels when the capture tool has them.
- **Keep secrets off screen.** Set keys and passwords before recording starts. Never type or print them during a shot.
- **Do not rely on sound.** Every fact is in the picture or in a label.

## How to make one

1. **Write the storyboard first.** List the steps, the context lines of each card, and every shot with its caption, before recording anything. Read the captions top to bottom. They should tell the whole story without the footage.
2. **Do a dry run.** Walk the whole flow once without recording. Find every button, wait, and error now, so no shot is spent searching.
3. **Record each shot as its own clip.** Name the files in storyboard order. `capture.md` beside this file lists ways to capture a window.
4. **Check the storyboard, then build.** Run `python3 scripts/build_demo.py storyboard.json --check`. It validates the storyboard and prints the length of every card and shot. Run the command again without `--check` to render the video.
5. **Review every frame sheet.** The script writes contact sheets to a folder beside the video, one frame per card and shot. Read all of them against the checklist below. Fix the storyboard or record a shot again, and rebuild.
6. **Hand it over.** Give the path of the video, its length, and one line per step. Say what was scripted, skipped, or sped up. Leave one copy where the user keeps their videos. If the tool you send files with has a size limit, encode a smaller copy just to send, then delete it, so the user isn't left wondering which of two copies is the real one.

A full-size build can take minutes and a lot of memory. If the machine is short on memory, run the build as a detached process that writes a log, and read the log, so the build survives if the agent's own shell is killed.

## Storyboard file

Paths are relative to the storyboard file. A shot takes a `clip` (a video or an animated GIF) or an `image`.

```json
{
  "title": "Publishing a game",
  "output": "publishing-a-game.mp4",
  "sections": [
    {
      "name": "Build the game",
      "context": ["We act as a game studio.", "The kit is private. Each studio gets a read-only key."],
      "shots": [
        {"clip": "clips/01-terminal.mkv", "caption": "A real terminal window, commands run live"}
      ]
    },
    {
      "name": "Upload it",
      "context": ["As the studio, on the website"],
      "shots": [
        {"clip": "clips/02-library.gif", "caption": "Go to the game library"},
        {"clip": "clips/03-upload.gif", "caption": "Upload the files (a script picks them here)", "hold": 2},
        {"clip": "clips/04-checks.mkv", "caption": "The site checks the files automatically", "speed": 25},
        {"image": "clips/05-result.png", "caption": "Every check passed"}
      ]
    },
    {
      "label": "Another way",
      "name": "Convert an existing game",
      "context": ["Then the same steps as before"],
      "shots": [
        {"clip": "clips/06-convert.mkv", "caption": "A real terminal window, commands run live", "start": 3, "end": 41}
      ]
    }
  ],
  "end": {"title": "That's the whole flow", "recap": "Built, uploaded, checked and live"}
}
```

- A section without a `label` is a numbered step. A section with a `label` shows that label in place of the step number and is not counted.
- `start` and `end` trim a clip, in seconds. `speed` plays it faster. `hold` freezes its last frame for that many seconds.
- `seconds` sets how long an image stays. The script lengthens any shot that is too short for its caption to be read.
- `"card_only": true` lets a section show its card with no shots.
- `size` (default `[1280, 720]`) and `fps` (default 15) are optional.

The script needs Python 3, Pillow, and ffmpeg. It finds ffmpeg on the PATH or in the `imageio-ffmpeg` package, or takes `--ffmpeg`. Pass `--font` and `--font-bold` when it finds no system font.

## Review checklist

Read every contact sheet, then play the video once from start to finish.

1. Does each caption match what its shot shows?
2. Can every caption and every line of footage text be read at the size the viewer will watch?
3. Does the footage of each step show its result, not only the action?
4. Is everything scripted, skipped, sped up, or test-only labelled?
5. Is any key, password, token, personal address, or unrelated window visible in any frame?
6. Does any shot freeze, go blank, or cut off mid-action?
7. Do the step names on the cards match the end card's one-line list?
8. Would the test in Purpose pass for someone who has never seen the product?
