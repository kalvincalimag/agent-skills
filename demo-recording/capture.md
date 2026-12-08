# Capturing shots

Ways to record one window as one clip. Use whichever fits the machine and the agent. The build script accepts any video ffmpeg can read, animated GIFs, and still images.

## A window, with ffmpeg

Record at the frame rate of the final video (15 by default). Stop the recording with `q`, or give `-t <seconds>`.

- **Windows.** `ffmpeg -f gdigrab -framerate 15 -i title="<exact window title>" clip.mkv` records the part of the screen where that window is. Any window on top of it is recorded instead: another app, a dialog, a task switcher. Use it only when nobody else is using the computer. Set a unique title first, so the match cannot pick a different window.
- **Windows, while someone uses the computer.** `scripts/wincap.cs` copies the window itself with `PrintWindow`, so it records the right picture while the window is covered or moved off-screen. It cannot record a minimized window. Build it with the compiler that ships with Windows, then pipe its frames into ffmpeg; it stops when a stop file appears or the window closes:

  ```
  C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe -nologo -O -r:System.Drawing.dll -out:wincap.exe wincap.cs
  wincap.exe "<exact window title>" 15 C:\path\stop.txt | ffmpeg -f rawvideo -pix_fmt bgra -s <w>x<h> -r 15 -i - -c:v libx264 -pix_fmt yuv420p clip.mkv
  ```

  It prints the window's size first; pass that as `-s`. With a fourth argument, a `.png` path, it saves one frame and exits, which is a quick check before recording.
- **macOS.** `ffmpeg -f avfoundation -list_devices true -i ""` lists the screens. `ffmpeg -f avfoundation -framerate 15 -i "<screen index>:none" clip.mkv` records one, and `-vf crop=w:h:x:y` cuts it to the window.
- **Linux (X11).** `ffmpeg -f x11grab -framerate 15 -video_size <w>x<h> -i :0.0+<x>,<y> clip.mkv` records a rectangle of the screen.

Record to `.mkv`. An interrupted `.mkv` still plays; an interrupted `.mp4` often does not.

## A terminal

- Give the window a unique title, a large font, and a fixed size before recording.
- Let a script inside the window type each comment and command, one character at a time with a short pause, then run it. The window needs no keyboard focus, and the typing pace is the same in every take.
- Set every key and token in the environment before the recording starts. Check that no command prints them.
- Clear the window before the first command.
- On Windows, turn off QuickEdit in the console (clear `ENABLE_QUICK_EDIT_MODE` with `SetConsoleMode`). Otherwise one click in the window starts a selection, and all output stops until someone presses a key.
- In Windows PowerShell 5.1, a pipe between two programs (`a | b`) holds all of `a`'s output until `a` exits, so nothing appears live. To show a program's output as it comes, let the second program start the first and read its output itself, or run the pipe in `cmd`.
- A coding agent run without a person (such as `claude -p`) can start a server in the background and then wait for it before exiting, for up to ten minutes. Have the script that reads the agent's output stop the agent and everything it started once it reports its result, and say so on screen.

## A browser

- A browser agent's own recorder is the quickest source of clips with click markers. Recorders often cap the number of frames in one clip, so record a few actions per clip, and do the dry run first.
- Find elements by reference or label, not by remembered coordinates. Coordinates move when the page scrolls.
- For pages the agent serves locally, a test runner such as Playwright can record video of a scripted session at a fixed viewport.
- Size the viewport close to the footage area of the final video, 1280 by 620 for a 1280 by 720 video. The footage then fills the frame without shrinking.
- A page that draws with the graphics card, such as a game or a canvas, can come out wrong in a headless browser: blank frames, missing pictures, shader errors in the console. Record it in a real browser window. In Playwright that is `headless: false` with the installed browser as `channel`. Compare a dry-run screenshot with what a person sees before recording.
- A video recorded by a test runner shows no cursor. Let the script draw a pointer and a click ring on the page, and move it before each click. Point at the edge of a control, so the pointer does not cover its label. Say in a caption that a script moves the pointer.
- A test runner can misplace clicks inside a frame that the page scales. Read the element's box from inside the frame, scale it by the frame's box on the page, and click that point with the mouse.
- Chrome stops drawing a window that another window covers completely, so even `wincap` records a frozen picture of it. Bring each window to the front before its shot, and ask the person not to use the computer until you say the recording is done.
- When an agent drives the person's own Chrome through an extension, a tab the agent opens may not be the tab the window shows. Drive the tab that is on screen.
- While an extension drives Chrome, Chrome can show a bar saying the browser is being debugged. It comes and goes and pushes the page down. Crop the address bar and the page separately and stack them, and pick the page's top for each stretch of frames from one pixel that changes colour when the bar shows. The same crop drops the tab strip and bookmarks, which can show personal pages.
- When each shot depends on the one before, record the whole session as one video. Have the script write the second each shot starts and ends to a file, and cut the shots in the storyboard with `start` and `end`.

## Long waits

Record the whole wait. In the storyboard, set `speed` on that shot so the wait takes a few seconds. The band shows the speed. A wait with nothing to see can be cut with `start` and `end`. Say on the next caption what finished.

## Before building

- Play each clip once. Record a clip again if it shows a secret, a notification, or a wrong click.
- Keep the raw clips until the video is accepted. A caption change needs only a rebuild, not a new recording.
