#!/usr/bin/env bash
# Engine tests: typecheck and unit tests, then check, render, review, audit, audio and cleanup on a
# generated frame-coded clip, then the web recorder tests. Needs node, ffmpeg and ffprobe on PATH.
# Installs the engine on first run. Takes about five minutes.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
engine="$(cd "$here/../engine" && pwd)"
native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s' "$1"; fi; }
demo_mjs="$(native "$engine/bin/demo.mjs")"
demo() { node "$demo_mjs" "$@"; }
engine_home="${DEMO_ENGINE_HOME:-$HOME/.cache/demo-recording/engine}"

work="$(mktemp -d "${TMPDIR:-/tmp}/demo engine test.XXXXXX")" # the space is on purpose
scratch="$engine_home/test-$$"
render_pid=""
run_id=""
# Stops and removes a run this suite was in the middle of killing when a check failed, then the suite's folders.
cleanup() {
  [ -n "$render_pid" ] && kill -9 "$render_pid" 2>/dev/null
  if [ -n "$run_id" ] && [ -e "$engine_home/runs/$run_id" ]; then
    node --input-type=module -e 'const runs = await import(process.argv[1]); runs.killRunProcesses(process.argv[2]); runs.removeRunDir(process.argv[3]);' \
      "$(node -p 'require("url").pathToFileURL(process.argv[1]).href' "$(native "$engine/bin/run-dir.mjs")")" "$run_id" "$(native "$engine_home/runs/$run_id")"
  fi
  rm -rf "$work" "$scratch"
}
trap cleanup EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "ok: $*"; }
# Run folders this suite started (another session may be running the engine at the same time).
# Real paths, because a temp folder can be named in the short 8.3 form on Windows.
new_runs() {
  local id
  for id in $(comm -13 <(printf '%s\n' "$1" | sort) <(ls "$engine_home/runs" 2>/dev/null | sort)); do
    node -e 'const o = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); const real = (p) => require("fs").realpathSync.native(p); process.exit(real(o.cwd) === real(process.argv[2]) ? 0 : 1)' \
      "$(native "$engine_home/runs/$id/owner.json")" "$(native "$work")" 2>/dev/null && echo "$id"
  done
  return 0
}
temp_leftovers() { ls "$(node -p 'require("os").tmpdir()')" 2>/dev/null | grep -Ei '^(remotion|react-motion)' | sort || true; }
processes_with() {
  if command -v powershell.exe >/dev/null 2>&1; then
    powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*$1*' -and \$_.ProcessId -ne \$PID }).Count" | tr -d '\r'
  else
    pgrep -f "$1" | wc -l | tr -d ' '
  fi
}
has_audio() { [ -n "$(ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 "$1")" ]; }

demo setup >/dev/null
runs_at_start="$(ls "$engine_home/runs" 2>/dev/null || true)"
temp_at_start="$(temp_leftovers)"

# Typecheck and unit tests run from a copy inside the engine home, where the packages are.
mkdir -p "$scratch/tests"
cp -r "$engine/src" "$engine/tsconfig.json" "$scratch/"
cp -r "$here/unit" "$here/fixtures" "$scratch/tests/"
(cd "$scratch" && node ../node_modules/typescript/bin/tsc -p tsconfig.json) || fail "typecheck"
(cd "$scratch" && node ../node_modules/tsx/dist/cli.mjs --test tests/unit/*.test.ts >"$work/unit.log" 2>&1) || { cat "$work/unit.log"; fail "unit tests"; }
pass "typecheck and unit tests (T3, T10)"

cd "$work"
mkdir raw
ffmpeg -v error -f lavfi -i "testsrc2=s=1440x900:r=60:d=12" \
  -f lavfi -i "color=black:s=12x1:r=60:d=12,geq=lum='255*mod(floor(N/pow(2\,X))\,2)':cb=128:cr=128,scale=1440:96:flags=neighbor" \
  -filter_complex "[0:v][1:v]overlay=0:0:shortest=1,format=yuv420p" -c:v libx264 -crf 16 -preset veryfast -r 60 raw/app.mp4
clip_hash="$(sha256sum raw/app.mp4)"
cat >storyboard.json <<'EOF'
{
  "version": 2,
  "title": "Engine test",
  "output": { "dir": "out", "resolution": "540p" },
  "sources": { "app": { "file": "raw/app.mp4", "frame": "browser" } },
  "scenes": [
    { "id": "a", "chapter": "Start", "source": "app", "in": 0, "out": 3, "zoom": "off" },
    { "id": "b", "chapter": "Wait", "source": "app", "in": 3, "out": 11, "zoom": "off", "timer": true,
      "ramps": [{ "from": 4, "to": 10, "speed": 4 }] }
  ],
  "cuts": [{ "id": "hero", "scenes": ["a", "b"] }],
  "end": { "title": "Done" }
}
EOF
cat >raw/clicks.json <<'EOF'
{ "version": 1, "viewport": { "width": 1440, "height": 900 }, "scale": 2, "scripted": true, "events": [
  { "t": 0.5, "x": 100, "y": 100, "box": [90, 90, 20, 20], "label": "Save" },
  { "t": 1.5, "x": 100, "y": 100, "box": [90, 90, 20, 20], "label": "Save" } ] }
EOF

# T1: check accepts the fixture.
demo check storyboard.json >check.log 2>&1 || { cat check.log; fail "T1 check rejected the fixture"; }
grep -q "storyboard ok" check.log || fail "T1 check did not say ok"
demo check storyboard.json --json >timeline.json || fail "T1 check --json"
pass "T1 check accepts the fixture"

# T2: check rejects each broken storyboard with a message that says what to fix.
variant() { node -e 'const fs = require("fs"); const sb = JSON.parse(fs.readFileSync("storyboard.json", "utf8")); '"$2"'; fs.writeFileSync(process.argv[1], JSON.stringify(sb));' "$1.json"; }
rejects() {
  local said
  if said="$(demo check "$1.json" 2>&1)"; then fail "T2 check accepted $1"; fi
  grep -qF -- "$2" <<<"$said" || fail "T2 check on $1 did not say \"$2\"; it said: $said"
}
variant long-callout 'sb.scenes[0].callouts = [{ text: "one two three four five six seven", at: 1 }]'
rejects long-callout "has 7 words; use 2 to 6"
variant missing-clip 'sb.sources.app.file = "raw/missing.mp4"'
rejects missing-clip "file not found: raw/missing.mp4"
variant unknown-scene 'sb.cuts[0].scenes.push("nope")'
rejects unknown-scene 'unknown scene "nope"'
variant reversed 'sb.scenes[0].out = 0'
rejects reversed "out (0) must be after in (0)"
variant overlap 'sb.scenes[0].callouts = [{ text: "First callout here", at: 0.5 }, { text: "Second callout here", at: 1 }]'
rejects overlap "overlap; show one at a time"
variant ambiguous 'sb.sources.app.clicks = "raw/clicks.json"; sb.scenes[0].callouts = [{ text: "Saves the report", click: "Save" }]'
rejects ambiguous "matches 2 events in the scene; it must match exactly one"
printf '{ "title": "Old", "output": "out.mp4", "sections": [] }' >v1.json
rejects v1 "storyboard.md"
pass "T2 check rejects broken storyboards"

# T4 and T5: the hero cut shows exactly the source frames the storyboard asks for, and review writes its files.
demo render storyboard.json --cut hero --concurrency 2 >render.log 2>&1 || { cat render.log; fail "T4 render hero"; }
node "$(native "$here/frame-truth.mjs")" out/hero.mp4 timeline.json hero hero || fail "T4 hero frame truth"
has_audio out/hero.mp4 && fail "T6 a storyboard without audio rendered an audio track"
[ -f out/review/hero/sheet-01.png ] && [ -f out/review/hero/timeline.txt ] || fail "T5 no contact sheet or timeline"
[ "$(ls out/review/hero/cut-*.png | wc -l)" -eq 3 ] || fail "T5 expected one strip per boundary (3)"
frames="$(node -p 'JSON.parse(require("fs").readFileSync("timeline.json", "utf8")).demos.find((d) => d.id === "hero").frames')"
[ "$(ls out/review/hero/pii/*.png | wc -l)" -ge $(((frames + 119) / 120)) ] || fail "T5 fewer secrets-scan frames than one every 2 s"
pass "T4 hero frame truth, T5 review files"

# T4b: the audit is one continuous take with its labels on screen.
demo render storyboard.json --mode audit --concurrency 2 >audit.log 2>&1 || { cat audit.log; fail "T4b render audit"; }
node "$(native "$here/frame-truth.mjs")" out/audit.mp4 timeline.json audit audit || fail "T4b audit frame truth"
pass "T4b audit frame truth"

# T8: rendering never touches the clips and leaves no run folder, temp files or processes, even when killed.
[ "$(sha256sum raw/app.mp4)" = "$clip_hash" ] || fail "T8 a render changed the source clip"
[ -z "$(new_runs "$runs_at_start")" ] || fail "T8 a finished command left a run folder: $(new_runs "$runs_at_start")"
node "$demo_mjs" render storyboard.json --cut hero --concurrency 2 >kill.log 2>&1 &
render_pid=$!
for _ in $(seq 1 240); do grep -q "bundling" kill.log && break; sleep 0.5; done
grep -q "bundling" kill.log || { kill -9 "$render_pid"; cat kill.log; fail "T8 render never started bundling"; }
run_id="$(new_runs "$runs_at_start" | head -n 1)"
[ -n "$run_id" ] || fail "T8 no run folder while rendering"
sleep 3
kill -9 "$render_pid"
wait "$render_pid" 2>/dev/null || true
render_pid=""
sleep 16 # a run folder younger than 15 s counts as starting up and is left alone
demo check storyboard.json >/dev/null 2>&1 || fail "T8 check after the kill"
[ ! -e "$engine_home/runs/$run_id" ] || fail "T8 the killed run's folder survived the sweep"
[ "$(processes_with "$run_id")" = "0" ] || fail "T8 a process from the killed run survived the sweep"
[ "$(sha256sum raw/app.mp4)" = "$clip_hash" ] || fail "T8 the killed render changed the source clip"
[ "$(temp_leftovers)" = "$temp_at_start" ] || fail "T8 Remotion left files in the system temp folder"
pass "T8 clips intact, killed run swept, no stray temp files or processes"

# T6: voice-over is optional; a voice clip turns on the audio track and holds the scene until the line ends.
variant voice 'sb.scenes = [sb.scenes[0]]; sb.scenes[0].voiceover = "Create a report now."; sb.cuts = [{ id: "vo", scenes: ["a"] }]'
said="$(env -u ELEVENLABS_API_KEY -u ELEVENLABS_VOICE_ID node "$demo_mjs" voiceover voice.json 2>&1)" || fail "T6 voiceover without a key failed"
grep -q "no TTS key" <<<"$said" || fail "T6 voiceover without a key did not say so: $said"
mkdir -p audio/vo
ffmpeg -v error -f lavfi -i "sine=frequency=330:duration=5" -c:a libmp3lame -q:a 4 audio/vo/a.mp3
printf '{ "words": [{ "text": "Create", "start": 0.2, "end": 0.6 }] }' >audio/vo/a.words.json
demo check voice.json --cut vo --mode showcase --json >voice-timeline.json || fail "T6 check with a voice clip"
scene_frames="$(node -p 'JSON.parse(require("fs").readFileSync("voice-timeline.json", "utf8")).demos[0].scenes[0].frames')"
[ "$scene_frames" -ge 300 ] || fail "T6 the scene ($scene_frames frames) ends before its 5 s voice clip"
grep -q "Voice: ElevenLabs" voice-timeline.json && fail "T6 a person's own recording was disclosed as an AI voice"
printf '{ "request": "test", "audio": "%s" }' "$(sha256sum audio/vo/a.mp3 | cut -d ' ' -f 1)" >audio/vo/a.source
demo check voice.json --cut vo --mode showcase --json >voice-timeline.json || fail "T6 check with a generated voice clip"
grep -q "Voice: ElevenLabs (AI)" voice-timeline.json || fail "T6 a generated voice clip was not disclosed"
demo render voice.json --cut vo --concurrency 2 >voice.log 2>&1 || { cat voice.log; fail "T6 render with voice"; }
has_audio out/vo.mp4 || fail "T6 the voice render has no audio track"
pass "T6 voice-over optional; a clip adds audio, lengthens the scene, and a generated one is disclosed"

[ -z "$(new_runs "$runs_at_start")" ] || fail "T8 run folders left after the suite: $(new_runs "$runs_at_start")"

cd "$here"
bash "$here/t9.sh"
bash "$here/t7.sh"
echo "all engine tests passed"
