#!/usr/bin/env bash
# t9, web recorder: a scripted session of the dummy app at 640x400 @2 becomes a 1280x800
# 60 fps mp4 and a valid clicks.json, its run folder is gone afterwards, and a script that
# types secret-shaped text is refused with a reason.
# Usage: bash <skill>/tests/t9.sh
set -euo pipefail

engine="$(cd "$(dirname "${BASH_SOURCE[0]}")/../engine" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
fail() { printf 'FAIL: %s\n' "$1" >&2; exit 1; }
# A native Windows node needs Windows paths, which cygpath gives under Git Bash.
native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s\n' "$1"; fi; }
gone() { node -e 'process.exit(require("node:fs").existsSync(process.argv[1]) ? 1 : 0)' "$1"; }
run_dir_of() { sed -n 's/^run-dir=//p' <<<"$1" | tr -d '\r'; }

demo="$(native "$engine/bin/demo.mjs")"
app_url="$(node -e 'console.log(require("node:url").pathToFileURL(process.argv[1]).href)' "$(native "$engine/../tests/fixtures/dummy-app.html")")"

cat > "$work/flow.ts" <<EOF
export default async function ({ page, rec }) {
  console.log("run-dir=" + process.env.DEMO_RUN_DIR);
  await page.goto("$app_url");
  await rec.pause(0.5);
  await rec.type(page.getByLabel("Report name"), "Q3 summary", "Report name");
  await rec.click(page.getByRole("button", { name: "New report" }), "New report");
  await rec.waitFor(page.getByRole("table", { name: "Report" }), "Report table");
  await rec.pause(0.5);
}
EOF

cat > "$work/secret.ts" <<EOF
export default async function ({ page, rec }) {
  console.log("run-dir=" + process.env.DEMO_RUN_DIR);
  await page.goto("$app_url");
  await rec.type(page.getByLabel("Report name"), "sk-" + "a".repeat(40), "Report name");
}
EOF

output="$(cd "$work" && node "$demo" record-web flow.ts --out out/flow --viewport 640x400 --scale 2 2>&1)" || { printf '%s\n' "$output" >&2; fail "record-web failed on a good script"; }
printf '%s\n' "$output"
grep -q "fps overall" <<<"$output" || fail "record-web did not print the frame rate it achieved"
run_dir="$(run_dir_of "$output")"
[[ -n "$run_dir" ]] || fail "the script did not print its run folder"
gone "$run_dir" || fail "the run folder is still there: $run_dir"

probe="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,avg_frame_rate:format=duration -of default=nw=1 "$(native "$work/out/flow.mp4")" | tr -d '\r')"
for line in width=1280 height=800 r_frame_rate=60/1 avg_frame_rate=60/1; do
  grep -qx "$line" <<<"$probe" || fail "the video is not $line: $(tr '\n' ' ' <<<"$probe")"
done
duration="$(sed -n 's/^duration=//p' <<<"$probe")"
node -e 'process.exit(Number(process.argv[1]) > 0 ? 0 : 1)' "$duration" || fail "the video has no duration: $duration"

cat > "$work/clicks-check.mjs" <<'EOF'
// Checks a clicks.json against the version 1 contract and what the flow script did.
import fs from "node:fs";

const clicks = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const onlyKeys = (object, keys) => Object.keys(object).every((key) => keys.includes(key));
const number = (value) => typeof value === "number" && Number.isFinite(value);

check(onlyKeys(clicks, ["version", "viewport", "scale", "scripted", "events"]), "unknown top-level keys");
check(clicks.version === 1, "version is not 1");
check(clicks.viewport?.width === 640 && clicks.viewport?.height === 400, "viewport is not 640x400");
check(clicks.scale === 2, "scale is not 2");
check(clicks.scripted === true, "scripted is not true");
const events = Array.isArray(clicks.events) ? clicks.events : [];
check(events.length > 0, "no events");
events.forEach((event, index) => {
  check(onlyKeys(event, ["t", "x", "y", "box", "label", "kind"]), `event ${index} has unknown keys`);
  check(number(event.t) && event.t >= 0, `event ${index} has no valid t`);
  check(number(event.x) && number(event.y), `event ${index} has no valid x, y`);
  check(["click", "type", "move"].includes(event.kind), `event ${index} has kind ${event.kind}`);
  if (event.box !== undefined) check(Array.isArray(event.box) && event.box.length === 4 && event.box.every(number) && event.box[2] > 0 && event.box[3] > 0, `event ${index} has a bad box`);
  if (index > 0) check(events[index - 1].t <= event.t, `event ${index} is earlier than the one before it`);
});
const clickEvents = events.filter((event) => event.kind === "click");
check(clickEvents.some((event) => event.label === "New report"), "no \"New report\" click");
check(events.some((event) => event.kind === "type" && event.label === "Report name"), "no typing event for \"Report name\"");
check(events.some((event) => event.kind === "move"), "no pointer moves");
for (const event of clickEvents) {
  const [x, y, w, h] = event.box ?? [NaN, NaN, NaN, NaN];
  check(x >= 0 && y >= 0 && x + w <= 640 && y + h <= 400, `click "${event.label}" has a box outside the viewport: ${event.box}`);
  check(event.x >= x && event.x <= x + w && event.y >= y && event.y <= y + h, `click "${event.label}" is outside its own box`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
EOF
node "$(native "$work/clicks-check.mjs")" "$(native "$work/out/flow.clicks.json")" || fail "clicks.json does not match the contract"

if secret_output="$(cd "$work" && node "$demo" record-web secret.ts --out out/secret --viewport 640x400 --scale 2 2>&1)"; then
  fail "record-web typed secret-shaped text"
fi
grep -q "looks like a secret" <<<"$secret_output" || fail "the refusal does not say why: $secret_output"
if grep -q "aaaaaaaaaa" <<<"$secret_output"; then fail "the refusal repeats the secret"; fi
[[ ! -e "$work/out/secret.mp4" && ! -e "$work/out/secret.clicks.json" ]] || fail "the refused script still wrote output"
secret_run_dir="$(run_dir_of "$secret_output")"
[[ -n "$secret_run_dir" ]] || fail "the secret script did not print its run folder"
gone "$secret_run_dir" || fail "the refused run left its folder: $secret_run_dir"

echo "t9 passed"
