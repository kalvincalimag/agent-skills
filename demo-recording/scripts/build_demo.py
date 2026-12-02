#!/usr/bin/env python3
"""Builds a labelled demo video from a storyboard file.

Usage: python3 build_demo.py STORYBOARD.json [--check] [--ffmpeg PATH]
                             [--font PATH] [--font-bold PATH]

The storyboard lists the title, the steps, and the shots inside each step.
Every shot must carry a caption. The script adds a title card, a card before
each step, a "STEP n OF N" line and the caption under every shot, and an end
card, then writes the video and a folder of contact sheets for review.

--check validates the storyboard and prints the timing without rendering.
Needs Python 3, Pillow and ffmpeg (on PATH, from the imageio-ffmpeg package,
or given with --ffmpeg).
"""
import argparse
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

BACKGROUND = (11, 9, 17)
CAPTION = (244, 242, 250)
KICKER = (187, 155, 241)
MUTED = (150, 147, 163)
WORDS_PER_SECOND = 4.0
MIN_SHOT_SECONDS = 2.5


class StoryboardError(Exception):
    pass


def find_ffmpeg(given):
    if given:
        return given
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        raise StoryboardError("ffmpeg not found: install it, or pip install imageio-ffmpeg, or pass --ffmpeg")


def find_font(given, bold):
    if given:
        return given
    windows = pathlib.Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    names = (["seguisb.ttf", "segoeuib.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"])
    candidates = [windows / n for n in names]
    candidates += [pathlib.Path(p) for p in (
        ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/Library/Fonts/Arial Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
         "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]
        if bold else
        ["/System/Library/Fonts/Supplemental/Arial.ttf", "/Library/Fonts/Arial.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf",
         "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"])]
    for path in candidates:
        if path.is_file():
            return str(path)
    raise StoryboardError("no font found: pass --font and --font-bold with paths to .ttf files")


def read_seconds(text, floor):
    words = len(re.findall(r"\S+", text))
    return max(floor, math.ceil(words / WORDS_PER_SECOND * 2) / 2)


def load(path):
    board = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    base = pathlib.Path(path).resolve().parent
    problems = []
    if not str(board.get("title", "")).strip():
        problems.append("title is missing")
    sections = board.get("sections") or []
    if not sections:
        problems.append("sections is empty")
    for s_index, section in enumerate(sections, 1):
        where = f"section {s_index}"
        if not str(section.get("name", "")).strip():
            problems.append(f"{where}: name is missing")
        if len(section.get("context") or []) > 3:
            problems.append(f"{where}: context has more than 3 lines")
        shots = section.get("shots") or []
        if not shots and not section.get("card_only"):
            problems.append(f"{where}: no shots (set card_only to show the card alone)")
        for index, shot in enumerate(shots, 1):
            at = f"{where} shot {index}"
            if not str(shot.get("caption", "")).strip():
                problems.append(f"{at}: caption is missing; every shot needs one")
            sources = [k for k in ("clip", "image") if shot.get(k)]
            if len(sources) != 1:
                problems.append(f"{at}: give exactly one of clip or image")
                continue
            source = (base / shot[sources[0]]).resolve()
            if not source.is_file():
                problems.append(f"{at}: file not found: {shot[sources[0]]}")
            shot["_source"] = str(source)
            shot["_kind"] = sources[0]
            if float(shot.get("speed", 1)) <= 0:
                problems.append(f"{at}: speed must be above 0")
    end = board.get("end") or {}
    if not str(end.get("title", "")).strip():
        problems.append("end.title is missing; close on a card that says what was shown")
    if problems:
        raise StoryboardError("\n".join(problems))
    board["_base"] = base
    numbered = [s for s in sections if not s.get("label")]
    for number, section in enumerate(numbered, 1):
        section["_kicker"] = f"STEP {number} OF {len(numbered)}"
    for section in sections:
        section.setdefault("_kicker", str(section.get("label", "")).upper())
    return board


class Painter:
    def __init__(self, width, height, font, font_bold):
        self.w, self.h = width, height
        self.k = height / 720
        self.band = round(100 * self.k)
        self.font, self.font_bold = font, font_bold

    def face(self, size, bold=False):
        return ImageFont.truetype(self.font_bold if bold else self.font, max(8, round(size * self.k)))

    def width_of(self, draw, text, face, tracking=0.0):
        return draw.textlength(text, font=face) + tracking * max(0, len(text) - 1)

    def centred(self, draw, y, text, face, fill, tracking=0.0):
        x = (self.w - self.width_of(draw, text, face, tracking)) / 2
        if not tracking:
            draw.text((x, y), text, font=face, fill=fill)
            return
        for char in text:
            draw.text((x, y), char, font=face, fill=fill)
            x += draw.textlength(char, font=face) + tracking

    def fits(self, text, size, bold=False, share=0.92):
        probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
        return self.width_of(probe, text, self.face(size, bold)) <= self.w * share

    def kicker(self, draw, y, text):
        self.centred(draw, y, text, self.face(13, bold=True), KICKER, tracking=4.6 * self.k)

    def band_image(self, kicker, caption):
        image = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        top = self.h - self.band
        draw.rectangle([0, top, self.w, self.h], fill=BACKGROUND + (255,))
        self.kicker(draw, top + 22 * self.k, kicker)
        self.centred(draw, top + 46 * self.k, caption, self.face(26), CAPTION)
        return image

    def card(self, kicker, title, lines, title_size=40):
        image = Image.new("RGB", (self.w, self.h), BACKGROUND)
        draw = ImageDraw.Draw(image)
        line_gap = 37 * self.k
        block = (36 * self.k if kicker else 0) + 64 * self.k + line_gap * len(lines)
        y = (self.h - block) / 2
        if kicker:
            self.kicker(draw, y, kicker)
            y += 36 * self.k
        self.centred(draw, y, title, self.face(title_size, bold=True), CAPTION)
        y += 64 * self.k
        for line in lines:
            self.centred(draw, y, line, self.face(23), MUTED)
            y += line_gap
        return image


def check_text(board, painter):
    problems = []
    if not painter.fits(board["title"], 44, bold=True):
        problems.append("title is too long for one line")
    for s_index, section in enumerate(board["sections"], 1):
        if not painter.fits(section["name"], 40, bold=True):
            problems.append(f"section {s_index}: name is too long for one line")
        for line in section.get("context") or []:
            if not painter.fits(line, 23):
                problems.append(f"section {s_index}: context line is too long: {line!r}")
        for index, shot in enumerate(section.get("shots") or [], 1):
            if not painter.fits(shot["caption"], 26):
                problems.append(f"section {s_index} shot {index}: caption is too long for one line: {shot['caption']!r}")
    if problems:
        raise StoryboardError("\n".join(problems))


def clip_seconds(ffmpeg, path):
    out = subprocess.run([ffmpeg, "-hide_banner", "-i", path], capture_output=True, text=True, errors="replace").stderr
    found = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", out)
    if not found:
        raise StoryboardError(f"cannot read the length of {path}")
    hours, minutes, seconds = found.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def plan_shot(ffmpeg, shot):
    """Returns (footage seconds after trim and speed, seconds to hold the last frame)."""
    caption_time = read_seconds(shot["caption"], MIN_SHOT_SECONDS)
    hold = float(shot.get("hold", 0))
    if shot["_kind"] == "image":
        return 0.0, max(float(shot.get("seconds", 0)), caption_time) + hold
    start = float(shot.get("start", 0))
    end = float(shot["end"]) if "end" in shot else clip_seconds(ffmpeg, shot["_source"])
    if end <= start:
        raise StoryboardError(f"{shot['_source']}: end must be after start")
    footage = (end - start) / float(shot.get("speed", 1))
    return footage, hold + max(0.0, caption_time - footage - hold)


def run(ffmpeg, args):
    done = subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", *args], capture_output=True, text=True, errors="replace")
    if done.returncode != 0:
        raise StoryboardError("ffmpeg failed:\n" + done.stderr.strip()[-1500:])


def encode_args(fps):
    return ["-r", str(fps), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-an"]


def render_card(ffmpeg, image, seconds, fps, out, work, name):
    still = work / f"{name}.png"
    image.save(still)
    run(ffmpeg, ["-loop", "1", "-t", f"{seconds:.3f}", "-i", str(still), *encode_args(fps), str(out)])


def render_shot(ffmpeg, painter, shot, kicker, fps, out, work, name):
    footage, hold = plan_shot(ffmpeg, shot)
    speed = float(shot.get("speed", 1))
    label = kicker + (f"  ·  SPED UP ×{speed:g}" if speed > 1 else "")
    band = work / f"{name}-band.png"
    painter.band_image(label, shot["caption"]).save(band)
    area_h = painter.h - painter.band
    bg = "0x%02x%02x%02x" % BACKGROUND
    fit = (f"scale=w={painter.w}:h={area_h}:force_original_aspect_ratio=decrease:flags=lanczos,"
           f"pad={painter.w}:{painter.h}:(ow-iw)/2:0:color={bg},setsar=1")
    total = footage + hold
    if shot["_kind"] == "image":
        source = ["-loop", "1", "-t", f"{total:.3f}", "-i", shot["_source"]]
        chain = f"[0:v]fps={fps},{fit}[v]"
    else:
        trim = f"trim=start={float(shot.get('start', 0)):.3f}" + (f":end={float(shot['end']):.3f}" if "end" in shot else "")
        chain = (f"[0:v]{trim},setpts=(PTS-STARTPTS)/{speed},fps={fps},{fit},"
                 f"tpad=stop_mode=clone:stop_duration={hold:.3f}[v]")
        source = ["-i", shot["_source"]]
    run(ffmpeg, [*source, "-loop", "1", "-i", str(band), "-filter_complex",
                 f"{chain};[v][1:v]overlay=0:0[o]", "-map", "[o]", "-t", f"{total:.3f}", *encode_args(fps), str(out)])
    return total


def contact_sheets(ffmpeg, video, marks, folder, painter):
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.png"):
        old.unlink()
    frames = folder / "_frames"
    frames.mkdir(exist_ok=True)
    for index, second in enumerate(marks):
        run(ffmpeg, ["-ss", f"{second:.3f}", "-i", str(video), "-frames:v", "1", str(frames / f"{index:04d}.png")])
    run(ffmpeg, ["-start_number", "0", "-i", str(frames / "%04d.png"), "-vf",
                 "scale=640:-1,tile=2x3:padding=6:color=white", str(folder / "sheet-%02d.png")])
    shutil.rmtree(frames)


def build(board, ffmpeg, painter, check_only):
    width, height = painter.w, painter.h
    fps = int(board.get("fps", 15))
    out = (board["_base"] / board.get("output", "demo.mp4")).resolve()
    timeline, marks, clock = [], [], 0.0

    def note(label, seconds):
        nonlocal clock
        timeline.append((clock, seconds, label))
        marks.append(clock + min(seconds - 0.2, max(seconds * 0.6, 0.2)))
        clock += seconds

    with tempfile.TemporaryDirectory() as tmp:
        work = pathlib.Path(tmp)
        parts = []

        def card(name, image, text):
            seconds = read_seconds(text, 3.0)
            part = work / f"{len(parts):04d}.mp4"
            if not check_only:
                render_card(ffmpeg, image, seconds, fps, part, work, f"card{len(parts)}")
            parts.append(part)
            note(name, seconds)

        card("title", painter.card("", board["title"], [], title_size=44), board["title"])
        for section in board["sections"]:
            lines = section.get("context") or []
            card(f"card: {section['name']}", painter.card(section["_kicker"], section["name"], lines),
                 " ".join([section["name"], *lines]))
            for shot in section.get("shots") or []:
                part = work / f"{len(parts):04d}.mp4"
                if check_only:
                    footage, hold = plan_shot(ffmpeg, shot)
                    seconds = footage + hold
                else:
                    seconds = render_shot(ffmpeg, painter, shot, section["_kicker"], fps, part, work, f"shot{len(parts)}")
                parts.append(part)
                note(f"  {section['_kicker']}: {shot['caption']}", seconds)
        end = board["end"]
        recap = [end["recap"]] if end.get("recap") else []
        card("end", painter.card(str(end.get("label", "")).upper(), end["title"], recap), " ".join([end["title"], *recap]))

        for start, seconds, label in timeline:
            print(f"{int(start // 60)}:{start % 60:04.1f}  {seconds:5.1f}s  {label}")
        print(f"total {int(clock // 60)}:{clock % 60:04.1f}")
        if check_only:
            return None
        listing = work / "parts.txt"
        listing.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
        out.parent.mkdir(parents=True, exist_ok=True)
        run(ffmpeg, ["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", "-movflags", "+faststart", str(out)])
    sheets = out.with_name(out.stem + "-sheets")
    contact_sheets(ffmpeg, out, marks, sheets, painter)
    print(f"wrote {out}")
    print(f"review every sheet in {sheets}")
    return out


def main():
    parser = argparse.ArgumentParser(description="Build a labelled demo video from a storyboard.")
    parser.add_argument("storyboard")
    parser.add_argument("--check", action="store_true", help="validate and print the timing without rendering")
    parser.add_argument("--ffmpeg")
    parser.add_argument("--font")
    parser.add_argument("--font-bold")
    args = parser.parse_args()
    try:
        board = load(args.storyboard)
        width, height = board.get("size", [1280, 720])
        painter = Painter(int(width), int(height), find_font(args.font, False), find_font(args.font_bold, True))
        check_text(board, painter)
        build(board, find_ffmpeg(args.ffmpeg), painter, args.check)
    except StoryboardError as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
