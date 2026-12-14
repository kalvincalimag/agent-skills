# Capturing recordings

There are two tracks. Use the web track for anything that runs in a browser, and the desktop track for editors, terminals and native apps. Both produce 60 fps recordings that the engine frames, zooms and cuts. Record one continuous session per flow, then cut it into scenes with `in` and `out`; a scene is not a separate recording.

## Web: `record-web`

`record-web` drives a page with Playwright and records it at twice its CSS size, so the camera can zoom 2x without blur. It writes the video and a `clicks.json` log of every click, typed field and pointer move. `examples/record.example.ts` is a complete script.

```
node <this skill>/engine/bin/demo.mjs record-web flow.ts --out raw/app [--viewport 1440x900] [--scale 2] [--headed] [--channel chrome|msedge|chromium] [--max-seconds 600]
```

This writes `raw/app.mp4` (2880x1800 at 60 fps by default) and `raw/app.clicks.json`. The script's default export receives the page and a recorder, and needs no imports:

```ts
export default async function ({ page, rec }) {
  await page.goto("http://localhost:3000");
  await rec.pause(1);
  await rec.click(page.getByRole("button", { name: "New report" }), "New report");
  await rec.type(page.getByLabel("Report name"), "Quarterly sales", "Report name");
  await rec.waitFor(page.getByText("Report ready"), "Report ready");
  await rec.pause(1.5);
}
```

- `rec.click(locator, label)` moves the real mouse to the element along an eased path, clicks, and logs the click with the element's box. The label is what a callout's `click` anchor matches.
- `rec.type(locator, text, label)` focuses the field and types at a readable pace. It refuses text that looks like a key or token. Put secrets in the environment or the app's config before recording, never in the script.
- `rec.waitFor(locator, label)` waits for something to appear. `rec.pause(seconds)` holds so a result can be read.
- The recorder logs the pointer. The engine draws it from that log, so do not draw a pointer on the page.
- It records headless Chrome by default. A page that draws with the graphics card, such as a game, a map or a canvas, can come out blank or wrong headless: pass `--headed` and compare a dry-run frame with what a person sees.
- Find elements by role, label or text, not by coordinates. Coordinates move when the page scrolls.
- A page inside an iframe that the page scales can take a click in the wrong place. Read the element's box from inside the frame, scale it by the frame's box on the page, and click that point with `page.mouse`.
- It stops at `--max-seconds` or when the disk has less than 5 GB free, and it prints the frame rate it reached. Below 50 fps, close other heavy apps and record again.
- Play the whole recording once before writing the storyboard. Note the second each scene starts and ends; the click times in `clicks.json` help.

A browser agent's own recorder (such as a GIF recorder in a Chrome extension) is a fallback. It records few frames per second and often caps a clip's length, so record a few actions per clip and do the dry run first. Use `"zoom": "off"` on those sources, because the engine has no click log for them.

When an agent drives the person's own Chrome through an extension:

- A tab the agent opens may not be the tab the window shows. Drive the tab that is on screen.
- Chrome can show a bar saying the browser is being debugged. It comes and goes and pushes the page down. Crop the address bar and the page separately and stack them, and pick the page's top for each stretch of frames from one pixel that changes colour when the bar shows. The same crop drops the tab strip and bookmarks, which can show personal pages.

## Desktop and IDE

Record the window at 60 fps with a large font, then use `"frame": "window"` and a `title` in the storyboard. A 1080p window gives the camera little room, since zoom stops at 1.15 times the source's pixels; make the editor font large enough to read without zoom, or record a 4K or 2x display.

**Windows, with ffmpeg** (8.0 or later). `gfxcapture` records one window by its title, even while other windows cover it, and only the window's content, without the title bar:

```
ffmpeg -filter_complex "gfxcapture=window_title='^Report demo$':max_framerate=60:width=-2:height=-2,hwdownload,format=bgra" -fps_mode cfr -r 60 -c:v libx264 -crf 16 -pix_fmt yuv420p raw/editor.mkv
```

Stop it with `q`, or give `-t <seconds>`. The title is a regular expression, so set a unique window title first and anchor it with `^` and `$`. `width=-2:height=-2` keeps the size even, which the encoder needs. It records the real pointer; add `capture_cursor=0` to hide it.

**Windows, older ffmpeg.** `ffmpeg -f gdigrab -framerate 60 -i title="<exact window title>" clip.mkv` records the part of the screen where that window is, so any window on top of it is recorded instead: another app, a dialog, a task switcher. Use it only when nobody else is using the computer. `scripts/wincap.cs` copies the window itself with `PrintWindow`, so it records the right picture while the window is covered or off-screen. It cannot record a minimized window. Build it with the compiler that ships with Windows and pipe its frames into ffmpeg; it stops when a stop file appears or the window closes:

```
C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe -nologo -O -r:System.Drawing.dll -out:wincap.exe wincap.cs
wincap.exe "<exact window title>" 60 C:\path\stop.txt | ffmpeg -f rawvideo -pix_fmt bgra -s <w>x<h> -r 60 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p clip.mkv
```

It prints the window's size first; pass that as `-s`. With a fourth argument, a `.png` path, it saves one frame and exits, which is a quick check before recording. It rarely reaches 60 fps on a large window, so check the frame rate of what it wrote.

**OBS Studio** (any system). Set the canvas and output to 1920x1080 or larger at 60 fps, use a Window Capture source, record with CQP 16, and record to `.mkv`. Turn off any OBS zoom or cursor plugins.

**FocuSee** (Windows and macOS). Record at 60 fps and export the raw recording with its own zoom and cursor effects turned off; the engine adds those. If you keep FocuSee's effects, set `"zoom": "off"` on that source so the two cameras don't fight.

**Screen Studio** is macOS only. Export the raw recording without its automatic zoom, or set `"zoom": "off"`.

**macOS, with ffmpeg.** `ffmpeg -f avfoundation -list_devices true -i ""` lists the screens. `ffmpeg -f avfoundation -framerate 60 -i "<screen index>:none" clip.mkv` records one, and `-vf crop=w:h:x:y` cuts it to the window.

**Linux (X11).** `ffmpeg -f x11grab -framerate 60 -video_size <w>x<h> -i :0.0+<x>,<y> clip.mkv` records a rectangle of the screen.

Record to `.mkv`. An interrupted `.mkv` still plays; an interrupted `.mp4` often does not. `check` accepts H.264 and HEVC `.mkv` files as they are.

Chrome stops drawing a window that another window covers completely, so even `gfxcapture` or `wincap` records a frozen picture of it. Bring each window to the front before its part of the session, and ask the person not to use the computer until you say the recording is done. The web track's headless recorder does not have this problem.

## A terminal

- Give the window a unique title, a large font, and a fixed size before recording.
- Let a script inside the window type each comment and command, one character at a time with a short pause, then run it. The window needs no keyboard focus, and the typing pace is the same in every take.
- Before each command, type a comment line that says in plain words what the command does.
- Set every key and token in the environment before the recording starts. Check that no command prints them.
- Clear the window before the first command.
- On Windows, turn off QuickEdit in the console (clear `ENABLE_QUICK_EDIT_MODE` with `SetConsoleMode`). Otherwise one click in the window starts a selection, and all output stops until someone presses a key.
- In Windows PowerShell 5.1, a pipe between two programs (`a | b`) holds all of `a`'s output until `a` exits, so nothing appears live. To show a program's output as it comes, let the second program start the first and read its output itself, or run the pipe in `cmd`.
- A coding agent run without a person (such as `claude -p`) can start a server in the background and then wait for it before exiting, for up to ten minutes. Have the script that reads the agent's output stop the agent and everything it started once it reports its result, and say so on screen.

## Long waits

Record the whole wait. In the storyboard, put a ramp over it so it takes a few seconds, and turn on `timer` so the viewer still sees how long it really took. A wait with nothing to see can fall between two scenes instead: the showcase cut skips it and says "Edited for length", and the audit still plays all of it.

## Before writing the storyboard

- Play each recording once. Record again if it shows a secret, a notification, or a wrong click.
- Keep the raw recordings until the video is accepted. A callout or pacing change needs only a new render, not a new recording.
