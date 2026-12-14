#!/usr/bin/env bash
# t7, click/video sync: records the dummy app clicking "New report", then checks that the
# first video frame where the sync marker strip turns blue is within 2 frames (60 fps) of
# the click's t in clicks.json.
# Usage: bash <skill>/tests/t7.sh
set -euo pipefail

engine="$(cd "$(dirname "${BASH_SOURCE[0]}")/../engine" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
fail() { printf 'FAIL: %s\n' "$1" >&2; exit 1; }
# A native Windows node needs Windows paths, which cygpath gives under Git Bash.
native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s\n' "$1"; fi; }

demo="$(native "$engine/bin/demo.mjs")"
app_url="$(node -e 'console.log(require("node:url").pathToFileURL(process.argv[1]).href)' "$(native "$engine/../tests/fixtures/dummy-app.html")")"

cat > "$work/sync.ts" <<EOF
export default async function ({ page, rec }) {
  await page.goto("$app_url");
  await rec.pause(1);
  await rec.click(page.getByRole("button", { name: "New report" }), "New report");
  await rec.pause(1);
}
EOF

(cd "$work" && node "$demo" record-web sync.ts --out out/sync --viewport 640x400 --scale 2) || fail "record-web failed"
[[ -s "$work/out/sync.mp4" && -s "$work/out/sync.clicks.json" ]] || fail "record-web wrote no video or no clicks file"

cat > "$work/sync-check.mjs" <<'EOF'
// Reads the marker strip's colour in every video frame and compares its first change with the click.
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const [video, clicksFile] = process.argv.slice(2);
const fail = (message) => { console.error(`FAIL: ${message}`); process.exit(1); };
const clicks = JSON.parse(fs.readFileSync(clicksFile, "utf8"));
const click = clicks.events.find((event) => event.kind === "click" && event.label === "New report");
if (!click) fail("clicks.json has no \"New report\" click");

// The strip is the page's top 8 CSS px: average the middle half of rows 2..6 to one pixel per frame.
const { scale } = clicks;
const filter = `crop=iw/2:${4 * scale}:iw/4:${2 * scale},scale=1:1:flags=area`;
const ffmpeg = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", video, "-vf", filter, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
if (ffmpeg.status !== 0) fail(`ffmpeg could not read ${video}: ${ffmpeg.stderr}`);
const pixel = (frame) => [...ffmpeg.stdout.subarray(frame * 3, frame * 3 + 3)];
const frames = ffmpeg.stdout.length / 3;
const isIdle = ([r, g, b]) => r > 190 && g > 190 && b > 190 && Math.max(r, g, b) - Math.min(r, g, b) < 30;
const isWorking = ([r, , b]) => b > 180 && r < 110;

const turned = Array.from({ length: frames }, (_, frame) => frame).find((frame) => isWorking(pixel(frame)));
if (turned === undefined) fail("the marker strip never turned blue");
if (turned === 0 || !isIdle(pixel(turned - 1))) fail(`the marker strip was not idle grey just before frame ${turned} (${pixel(turned - 1)})`);

const expected = click.t * 60;
const offset = turned - expected;
console.log(`click at t=${click.t.toFixed(4)} s = frame ${expected.toFixed(2)}; marker turns blue at frame ${turned}; offset ${offset.toFixed(2)} frames (${((offset / 60) * 1000).toFixed(1)} ms)`);
if (Math.abs(offset) > 2) fail(`the marker changes ${offset.toFixed(2)} frames from the click's t; allowed is 2`);
EOF

node "$(native "$work/sync-check.mjs")" "$(native "$work/out/sync.mp4")" "$(native "$work/out/sync.clicks.json")" || fail "the click is out of sync with the video"
echo "t7 passed"
