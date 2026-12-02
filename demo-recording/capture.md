# Capturing shots

Ways to record one window as one clip. Use whichever fits the machine and the agent. The build script accepts any video ffmpeg can read, animated GIFs, and still images.

## A window, with ffmpeg

Record at the frame rate of the final video (15 by default). Stop the recording with `q`, or give `-t <seconds>`.

- **Windows.** `ffmpeg -f gdigrab -framerate 15 -i title="<exact window title>" clip.mkv` records one window by its title, even when another window has focus. Set a unique title first, so the match cannot pick a different window.
- **macOS.** `ffmpeg -f avfoundation -list_devices true -i ""` lists the screens. `ffmpeg -f avfoundation -framerate 15 -i "<screen index>:none" clip.mkv` records one, and `-vf crop=w:h:x:y` cuts it to the window.
- **Linux (X11).** `ffmpeg -f x11grab -framerate 15 -video_size <w>x<h> -i :0.0+<x>,<y> clip.mkv` records a rectangle of the screen.

Record to `.mkv`. An interrupted `.mkv` still plays; an interrupted `.mp4` often does not.

## A terminal

- Give the window a unique title, a large font, and a fixed size before recording.
- Let a script inside the window type each comment and command, one character at a time with a short pause, then run it. The window needs no keyboard focus, and the typing pace is the same in every take.
- Set every key and token in the environment before the recording starts. Check that no command prints them.
- Clear the window before the first command.

## A browser

- A browser agent's own recorder is the quickest source of clips with click markers. Recorders often cap the number of frames in one clip, so record a few actions per clip, and do the dry run first.
- Find elements by reference or label, not by remembered coordinates. Coordinates move when the page scrolls.
- For pages the agent serves locally, a test runner such as Playwright can record video of a scripted session at a fixed viewport.
- Size the viewport close to the footage area of the final video, 1280 by 620 for a 1280 by 720 video. The footage then fills the frame without shrinking.
- A page that draws with the graphics card, such as a game or a canvas, can come out wrong in a headless browser: blank frames, missing pictures, shader errors in the console. Record it in a real browser window. In Playwright that is `headless: false` with the installed browser as `channel`. Compare a dry-run screenshot with what a person sees before recording.
- A video recorded by a test runner shows no cursor. Let the script draw a pointer and a click ring on the page, and move it before each click. Point at the edge of a control, so the pointer does not cover its label. Say in a caption that a script moves the pointer.
- A test runner can misplace clicks inside a frame that the page scales. Read the element's box from inside the frame, scale it by the frame's box on the page, and click that point with the mouse.
- When each shot depends on the one before, record the whole session as one video. Have the script write the second each shot starts and ends to a file, and cut the shots in the storyboard with `start` and `end`.

## Long waits

Record the whole wait. In the storyboard, set `speed` on that shot so the wait takes a few seconds. The band shows the speed. A wait with nothing to see can be cut with `start` and `end`. Say on the next caption what finished.

## Before building

- Play each clip once. Record a clip again if it shows a secret, a notification, or a wrong click.
- Keep the raw clips until the video is accepted. A caption change needs only a rebuild, not a new recording.
