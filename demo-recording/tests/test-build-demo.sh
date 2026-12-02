#!/usr/bin/env bash
# Tests scripts/build_demo.py: a storyboard builds into a video with contact
# sheets, the timing plan covers every card and shot, and bad storyboards are
# rejected with the reason.
# Usage: bash demo-recording/tests/test-build-demo.sh
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
script="$here/scripts/build_demo.py"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
fail() { printf 'FAIL: %s\n' "$1" >&2; exit 1; }
py=""
# On Windows, python3 can be a store shortcut that runs nothing, so try each.
for candidate in python3 python; do
  if "$candidate" -c "import PIL" >/dev/null 2>&1; then py="$candidate"; break; fi
done
[[ -n "$py" ]] || fail "no Python with Pillow found"
# A native Windows Python needs a Windows path, which cygpath gives under Git Bash.
if command -v cygpath >/dev/null 2>&1; then work_arg="$(cygpath -m "$work")"; script="$(cygpath -m "$script")"; else work_arg="$work"; fi

"$py" - "$work_arg" <<'EOF'
import json, pathlib, sys
from PIL import Image
work = pathlib.Path(sys.argv[1])
Image.new("RGB", (1280, 620), (30, 90, 160)).save(work / "blue.png")
Image.new("RGB", (800, 620), (160, 60, 30)).save(work / "narrow.png")
frames = [Image.new("RGB", (640, 310), (20 * i, 120, 60)) for i in range(10)]
frames[0].save(work / "clip.gif", save_all=True, append_images=frames[1:], duration=200, loop=0)
good = {
    "title": "A test flow", "output": "out/demo.mp4",
    "sections": [
        {"name": "First step", "context": ["Who acts and where"],
         "shots": [{"image": "blue.png", "caption": "A still shot"},
                   {"clip": "clip.gif", "caption": "A moving shot", "speed": 2}]},
        {"name": "Second step", "shots": [{"image": "narrow.png", "caption": "A narrow shot", "seconds": 4}]},
        {"label": "Another way", "name": "A different start", "card_only": True},
    ],
    "end": {"title": "That is the flow", "recap": "First and second"},
}
(work / "good.json").write_text(json.dumps(good), encoding="utf-8")
no_caption = json.loads(json.dumps(good)); del no_caption["sections"][0]["shots"][0]["caption"]
(work / "no-caption.json").write_text(json.dumps(no_caption), encoding="utf-8")
missing = json.loads(json.dumps(good)); missing["sections"][1]["shots"][0]["image"] = "absent.png"
(work / "missing.json").write_text(json.dumps(missing), encoding="utf-8")
long_caption = json.loads(json.dumps(good)); long_caption["sections"][0]["shots"][0]["caption"] = "word " * 60
(work / "long.json").write_text(json.dumps(long_caption), encoding="utf-8")
no_end = json.loads(json.dumps(good)); del no_end["end"]
(work / "no-end.json").write_text(json.dumps(no_end), encoding="utf-8")
EOF

plan="$("$py" "$script" "$work_arg/good.json" --check)" || fail "--check rejected a good storyboard"
grep -q "STEP 1 OF 2: A still shot" <<<"$plan" || fail "plan lacks the first numbered step"
grep -q "STEP 2 OF 2: A narrow shot" <<<"$plan" || fail "a labelled section was counted as a step"
grep -q "card: A different start" <<<"$plan" || fail "plan lacks the card-only section"
grep -q "^total " <<<"$plan" || fail "plan lacks a total"
[[ ! -e "$work/out/demo.mp4" ]] || fail "--check rendered a video"

"$py" "$script" "$work_arg/good.json" >/dev/null || fail "build failed on a good storyboard"
[[ -s "$work/out/demo.mp4" ]] || fail "no video written"
ls "$work/out/demo-sheets"/sheet-*.png >/dev/null 2>&1 || fail "no contact sheets written"

"$py" - "$work_arg" <<'EOF' || fail "the rendered frames are wrong"
import pathlib, sys
from PIL import Image
sheet = Image.open(sorted((pathlib.Path(sys.argv[1]) / "out" / "demo-sheets").glob("sheet-*.png"))[0]).convert("RGB")
# Tile 3 (second row, left) is the still shot: footage on top, the band below it.
footage = sheet.getpixel((320, 366 + 100))
band = sheet.getpixel((20, 366 + 350))
assert abs(footage[2] - 160) < 30 and footage[2] > footage[0], f"footage pixel {footage}"
assert max(band) < 40, f"band pixel {band}"
# The band carries the caption in light text and the step line in purple.
strip = sheet.crop((0, 366 + 312, 640, 366 + 360))
raw = strip.tobytes()
pixels = [tuple(raw[i:i + 3]) for i in range(0, len(raw), 3)]
assert sum(1 for r, g, b in pixels if min(r, g, b) > 150) > 40, "no caption text in the band"
assert sum(1 for r, g, b in pixels if b > 150 and b - g > 30 and r > 100) > 10, "no step line in the band"
EOF

expect_reject() { # storyboard, expected message
  local out
  if out="$("$py" "$script" "$work_arg/$1" --check 2>&1)"; then fail "$1 was accepted"; fi
  grep -q "$2" <<<"$out" || fail "$1: message lacks '$2': $out"
}
expect_reject no-caption.json "caption is missing"
expect_reject missing.json "file not found"
expect_reject long.json "too long for one line"
expect_reject no-end.json "end.title is missing"

printf 'build_demo tests passed\n'
