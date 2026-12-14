# Storyboard file (version 2)

One `storyboard.json` describes every video made from one set of recordings. Paths in it are relative to the storyboard file, and every file it names must be inside the storyboard's folder. The engine writes only to `output.dir`, and `voiceover` writes only to `audio/vo/`.

Run `check` after every edit. It validates the file, prints the timeline of each video, and says what to fix.

## A complete example

`examples/storyboard.example.json` is a working storyboard for a recording made by `examples/record.example.ts`.

```json
{
  "version": 2,
  "title": "Publishing a game",
  "subtitle": "From upload to the first player",
  "theme": { "brandName": "Arcade", "accentColor": "#7C9CFF" },
  "output": { "dir": "out", "resolution": "1080p" },
  "sources": {
    "web": { "file": "raw/studio.mp4", "clicks": "raw/studio.clicks.json", "frame": "browser" },
    "term": { "file": "raw/terminal.mkv", "frame": "window", "title": "Terminal", "offset": 2.5 }
  },
  "scenes": [
    { "id": "build", "chapter": "Build the game", "source": "term", "in": 3, "out": 21,
      "zoom": "off", "ramps": [{ "from": 6, "to": 18, "speed": 8 }], "timer": true },
    { "id": "upload", "chapter": "Upload it", "source": "web", "in": 24, "out": 41,
      "callouts": [{ "text": "Checks run automatically", "click": "Upload" }] },
    { "id": "review", "chapter": "Review it", "source": "web", "in": 44, "out": 70,
      "layout": { "type": "pip", "inset": "term", "corner": "bottom-right" }, "label": "Test account" },
    { "id": "live", "chapter": "Play it", "source": "web", "in": 72, "out": 88 }
  ],
  "cuts": [
    { "id": "hero", "scenes": ["upload", "review", "live"], "target": [60, 90] },
    { "id": "full", "scenes": ["build", "upload", "review", "live"] }
  ],
  "end": { "title": "Live in four steps", "recap": "Built, uploaded, reviewed, played" },
  "disclosures": ["Test studio and sample game"],
  "audio": { "sfx": false }
}
```

## Fields

**Top level**

| field | meaning |
|---|---|
| `version` | Always `2`. |
| `title` | The intro card's title, in the viewer's words, up to 60 characters. |
| `subtitle` | An optional second line on the intro card. |
| `theme` | Optional: `brandName`, `accentColor`, `bgColor`, `surfaceColor` (6-digit hex), `fontFamily`, `fontPath` (a `.woff2` or `.ttf`), `logoPath` (a PNG or SVG). The default is neutral dark with Inter. A light `bgColor` switches the text to dark. |
| `output` | `dir` (default `out`) and `resolution`: `540p` for quick drafts, `1080p` (default), or `4k`. Every video is 60 fps. |
| `sources` | The raw recordings, by id. |
| `scenes` | The pieces of the story, cut from the sources. |
| `cuts` | The showcase videos. Each lists scenes in the order they play. |
| `end` | The outro card: `title` and an optional one-line `recap`. |
| `disclosures` | Extra honesty lines for the outro card, such as test data or a skipped step. The engine adds its own; see SKILL.md. |
| `audio` | `sfx` (soft clicks and whooshes, default off), `bed` (a music file you have the rights to), `bedVolume` (default 0.08). |

**A source**

| field | meaning |
|---|---|
| `file` | An H.264, HEVC, VP8, VP9 or ProRes video. `check` prints the ffmpeg command to convert anything else, and warns about a variable frame rate. |
| `clicks` | The `clicks.json` that `record-web` wrote. It drives auto-zoom, the drawn pointer and click anchors. |
| `frame` | `browser` (a neutral shell with three dots), `window` (a title bar showing `title`), or `none`. The frame never draws app UI. |
| `title` | The title bar text for `window`, up to 40 characters. |
| `offset` | Where this recording starts on the shared clock, in seconds. Leave it at 0 for one recording. For two recordings of the same session, set each one's start so that the same moment has the same time in both. |

**A scene**

Times are seconds on the shared clock, which is the recording's own time when there is one source.

| field | meaning |
|---|---|
| `id` | Lowercase letters, digits and hyphens. |
| `chapter` | The chapter chip's name, up to 40 characters. Consecutive scenes with the same chapter form one chapter. |
| `source` | The main recording. |
| `in`, `out` | Where the scene starts and ends. End it after the result is readable. |
| `layout` | `{"type": "single"}` (default), `{"type": "pip", "inset": "<source>", "corner": "bottom-right"}`, or `{"type": "split", "with": "<source>", "side": "left", "ratio": 0.5}`. `side` and `ratio` place the main source. |
| `zoom` | `"auto"` (default: zoom toward each logged click, then back out), `"off"`, or windows: `[{"at": 30, "until": 34, "box": [x, y, w, h]}]` with the box in the source's CSS pixels for web recordings or video pixels otherwise. The camera fits the box with a small margin. Zoom never enlarges source pixels by more than 15 %, so a 1x recording barely zooms. |
| `ramps` | Speed-ups: `[{"from": 6, "to": 18, "speed": 8}]`, `speed` above 1 and at most 64. The speed eases in and out, and a `×8` badge shows. A ramp must be long enough for its easing; `check` says the minimum. |
| `callouts` | At most one on screen at a time, 2 to 6 words, up to 32 characters. Placed by time (`{"text", "at"}`), on a logged click (`{"text", "click": "<label>"}`, which must match exactly one click in the scene), or on a voice-over word (`{"text", "word", "nth"}`). A click or word callout sits next to its target and leaves when the camera pulls back from it; a timed one sits at the bottom. |
| `timer` | Shows the real time elapsed in the scene, so a sped-up wait still shows how long it took. |
| `label` | A short tag shown for the whole scene, such as `Test account` or `Sample data`. |
| `voiceover` | The line spoken over this scene. Only used when the user wants voice-over; see `audio.md`. |

**A cut**

`id` names the output file (`out/<id>.mp4`) and cannot be `audit`. `scenes` lists the scenes in play order. A scene that picks up the same recording, in the same layout, at the instant the previous scene ended plays on as one shot: no crossfade, and the camera and pointer carry across the cut. Other scene changes crossfade. `target` is the length you want, `[60, 90]`; `check` warns when the cut misses it. When a cut skips more than half a second between scenes, the outro says "Edited for length", and a skip of more than 20 s shows a chip such as "12 min later".

## The audit video

The audit is not listed in `cuts`. `render --mode audit` makes `out/audit.mp4` from the same scenes. It plays the shared clock without a break from the earliest scene's `in` to the latest scene's `out`. A stretch that no scene covers keeps the layout of the scene before it. Ramps still apply and are marked. The camera stays still, callouts and voice-over are left out, and a badge reads "Continuous capture · 0:03–1:28 of 1:31".

## clicks.json (version 1)

`record-web` writes it. A desktop tool can write the same shape with `scale: 1`.

```json
{ "version": 1, "viewport": { "width": 1440, "height": 900 }, "scale": 2, "scripted": true,
  "events": [ { "t": 4.21, "x": 612, "y": 388, "box": [560, 372, 104, 32], "label": "Upload", "kind": "click" } ] }
```

`t` is seconds from the recording's first frame. `x`, `y` and `box` are CSS pixels; `scale` converts them to video pixels. `kind` is `click`, `type` or `move`. `scripted: true` adds the "Input scripted; pointer drawn from recorded moves" disclosure.

## Moving a version 1 file

Version 1 had `sections` of `shots`, each its own clip, with a caption band under every shot. Version 2 has no caption bands and no step cards, because chapters and the picture carry the story.

1. Add `"version": 2`. Keep `title` and `end`.
2. Turn each clip into a source. Use one source when the shots came from one recording.
3. Turn each shot into a scene: its section's name becomes `chapter`, `start` and `end` become `in` and `out`, and `speed` becomes a ramp over the scene.
4. Drop the captions. Keep a caption only where the picture cannot show its point, rewritten as a callout of 2 to 6 words.
5. Move each section's `context` lines into the intro `subtitle`, a scene `label`, or `disclosures`.
6. List the scenes in one cut.
