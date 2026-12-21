#!/usr/bin/env bash
# Checks the skill's reference files. Run: bash name-check/tests/test-references.sh
#
# Fails when:
# - a line with a link has no YYYY-MM-DD date, the day it was opened;
# - SKILL.md has a web link, which belongs in a reference file with its date;
# - a country file lacks one of the required sections;
# - a region's country table and the country files disagree;
# - a relative link or its #anchor does not resolve.
set -uo pipefail

skill="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
failures=0
ok() { printf 'ok   %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1" >&2; failures=$((failures + 1)); }

# Every web link in the references carries the date it was opened.
undated="$(grep -rnE 'https?://' "$skill/references" | grep -vE '20[0-9]{2}-[0-9]{2}-[0-9]{2}' || true)"
[[ -z "$undated" ]] && ok "every reference link has an opened date" || bad "links without an opened date:
${undated//$skill\//}"

# SKILL.md links only to local files.
web="$(grep -nE 'https?://' "$skill/SKILL.md" || true)"
[[ -z "$web" ]] && ok "SKILL.md has no web links" || bad "SKILL.md has web links; move them to a reference file: $web"

# Every country file has the sections a check walks through.
sections=("## Trade mark register" "## Business and company registers" "## App stores" "## Domains"
  "## Meaning and pronunciation" "## Logo marks" "## Access and limits")
for f in "$skill"/references/countries/*.md; do
  missing=()
  for s in "${sections[@]}"; do grep -qxF "$s" "$f" || missing+=("$s"); done
  ((${#missing[@]} == 0)) && ok "$(basename "$f") has every section" || bad "$(basename "$f") lacks: ${missing[*]}"
done

# Each region lists exactly the country files that exist.
listed="$(cat "$skill"/references/regions/*.md | grep -oE '\(\.\./countries/[a-z]{2}\.md\)' | sed -E 's#.*/([a-z]{2}\.md)\)#\1#' | sort -u)"
present="$(cd "$skill/references/countries" && ls *.md | sort -u)"
[[ "$listed" == "$present" ]] && ok "region tables list every country file and no others" ||
  bad "region tables and country files differ:
$(diff <(printf '%s\n' "$listed") <(printf '%s\n' "$present"))"

# Slug of a Markdown heading, as GitHub makes it.
slug() { tr '[:upper:]' '[:lower:]' <<<"$1" | sed -E 's/[^a-z0-9 -]//g; s/ /-/g'; }

# Relative links and their anchors resolve.
while IFS= read -r file; do
  dir="$(dirname "$file")"
  while IFS= read -r target; do
    path="${target%%#*}"
    anchor=""; [[ "$target" == *"#"* ]] && anchor="${target#*#}"
    resolved="$file"; [[ -n "$path" ]] && resolved="$dir/$path"
    if [[ ! -f "$resolved" ]]; then bad "${file#"$skill/"}: link target not found: $target"; continue; fi
    if [[ -n "$anchor" ]]; then
      found=0
      while IFS= read -r heading; do
        [[ "$(slug "${heading#\#* }")" == "$anchor" ]] && { found=1; break; }
      done < <(grep -E '^#{1,6} ' "$resolved")
      ((found)) || bad "${file#"$skill/"}: anchor not found: $target"
    fi
  done < <(grep -oE '\]\([^)]+\)' "$file" | sed -E 's/^\]\((.*)\)$/\1/' | grep -vE '^(https?:|mailto:)')
done < <(find "$skill" -name '*.md' -not -path '*/examples/*')
((failures == 0)) && ok "relative links and anchors resolve"

if ((failures > 0)); then
  printf '%s check(s) failed\n' "$failures" >&2
  exit 1
fi
printf 'all reference checks passed\n'
