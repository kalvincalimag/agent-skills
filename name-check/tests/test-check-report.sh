#!/usr/bin/env bash
# Tests for name-check/check-report.sh. Run: bash name-check/tests/test-check-report.sh
set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
check="$here/../check-report.sh"
template="$here/../report-template.md"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
failures=0

ok() { printf 'ok   %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1" >&2; failures=$((failures + 1)); }

run() { out="$(bash "$check" "$@" 2>&1)"; status=$?; }
expect_status() { [[ $status -eq $1 ]] && ok "$2" || bad "$2: exit $status, want $1. Output: $out"; }
expect_out() { [[ "$out" == *"$1"* ]] && ok "$2" || bad "$2: output lacks '$1'. Output: $out"; }
expect_no_out() { [[ "$out" != *"$1"* ]] && ok "$2" || bad "$2: output has '$1'. Output: $out"; }

good="$tmp/good.md"
cat >"$good" <<'EOF'
# Name check: Brindle

- Date: 2026-01-15
- Said as: BRIN-dul
- For: app
- Countries: PH
- Classes: 9, 41, 42, because it names a mobile app
- Logo or character: no
- Variants searched: brindle, brindel, brindl*, `MKTXT:brindle~1`
- Confidence: Medium

This is a desk check of public sources on the date above. It is not legal advice or a clearance opinion.

## Confidence

Medium because:

- One mark one letter away exists in class 9.

## Closest hits

| Mark or name | Owner | Classes or field | Where | Status | Link | Why it matters |
| --- | --- | --- | --- | --- | --- | --- |
| BRINDEL | Example Corp | 9 | PH | registered | <https://example.com/brindel> | One letter away in the same class |

## Sources

| Layer | Country | Source | Search run | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| regional database | all | ASEAN IP Register | brindle, brindel | no conflict | 0 hits |
| trade mark register | PH | IPOPHL WIPO Publish | `MKTXT:brindle~1` | possible conflict | BRINDEL, class 9 |
| business register | PH | DTI BNRS | - | not reached | CAPTCHA; the user was away |
| app store | PH | App Store and Google Play | brindle, country ph | no conflict | |
| domain | PH | dotPH WHOIS | brindle.ph | no conflict | free |
| web and social | all | Web search | "brindle" app | no conflict | |
| meaning | PH | Native speaker | Filipino, Cebuano | no conflict | no meaning found |

## Next step

Order the national office's official search for classes 9, 41, and 42.

## Limits

The DTI search was not reached.
EOF

run "$good"
expect_status 0 "a complete report passes"
expect_out "7 source row(s), 1 closest hit(s)" "source rows and hits are counted"

# Each defect is made from the good report with one change.
mutate() { # name, sed expression
  sed -e "$2" "$good" >"$tmp/$1.md"
  run "$tmp/$1.md"
}

mutate pending 's/| possible conflict | BRINDEL, class 9 |/| pending | |/'
expect_status 1 "a pending source fails"
expect_out "source still pending: IPOPHL WIPO Publish" "the pending source is named"

mutate bad_status 's/| no conflict | 0 hits |/| clear | 0 hits |/'
expect_out "unknown status: clear" "an unknown status is reported"

mutate no_reason 's/| not reached | CAPTCHA; the user was away |/| not reached | |/'
expect_out "a not reached row needs notes" "a not reached row without a reason fails"

mutate no_search 's/| app store | PH | App Store and Google Play | brindle, country ph |/| app store | PH | App Store and Google Play | - |/'
expect_out "a searched source needs the search run" "a checked row without its search fails"

mutate bad_layer 's/^| meaning | PH |/| meanings | PH |/'
expect_out "unknown layer: meanings" "an unknown layer is reported"
expect_out "no meaning row for PH" "a country without a meaning row is reported"

mutate bad_country 's/^| domain | PH |/| domain | SG |/'
expect_out "country not in Countries: SG" "a row for a country out of scope is reported"
expect_out "no domain row for PH" "the missing domain row is reported"

mutate no_regional '/^| regional database |/d'
expect_out "no regional database row" "a report without a regional database fails"

mutate logo_yes 's/^- Logo or character: no/- Logo or character: yes/'
expect_out "no logo row, but a logo or character is in scope" "a logo in scope needs a logo row"

mutate conflict 's/| possible conflict | BRINDEL, class 9 |/| conflict | BRINDLE, class 9, live |/'
expect_out "a source shows a conflict, so Confidence must be Low" "a conflict forces Low"

sed -e 's/| possible conflict | BRINDEL, class 9 |/| not reached | site down |/' \
  -e 's/^- Confidence: Medium/- Confidence: High/' "$good" >"$tmp/high.md"
run "$tmp/high.md"
expect_out "a trade mark register was not reached, so Confidence cannot be High" "an unreached register rules out High"

mutate cleared 's/^- One mark one letter away exists in class 9./- The name is cleared in PH./'
expect_out "claims the name is cleared" "the word cleared is refused"

mutate safe 's/^The DTI search was not reached./The name is safe to use./'
expect_out "claims the name is cleared, safe" "safe to use is refused"

mutate no_link 's#<https://example.com/brindel>#see register#'
expect_out "closest hit has no link" "a hit without a link fails"

mutate none_found '/^| BRINDEL |/d; /^| Mark or name |/d; /^| --- | --- | --- | --- | --- | --- | --- |/d; s/^## Closest hits/## Closest hits\n\nNone found./'
expect_status 0 "None found. replaces the hits table"

mutate placeholder 's/^- Said as: BRIN-dul/- Said as: <how it is said>/'
expect_out "placeholder left in: <how it is said>" "a placeholder is reported"
expect_no_out "placeholder left in: <https" "an autolink is not a placeholder"

mutate comment 's/^## Limits/## Limits\n\n<!-- fill me -->/'
expect_out "template comment left in" "a template comment is reported"

mutate no_disclaimer '/not legal advice/d'
expect_out "missing the line saying this is not legal advice" "the disclaimer is required"

mutate bad_date 's/^- Date: 2026-01-15/- Date: 15 Jan 2026/'
expect_out "Date is not YYYY-MM-DD" "a malformed date is reported"

mutate bad_conf 's/^- Confidence: Medium/- Confidence: Good/'
expect_out "Confidence is not High, Medium, or Low: Good" "an unknown level is reported"

mutate empty_next '/^Order the national office/d'
expect_out "empty section: ## Next step" "an empty section is reported"

mutate no_limits '/^## Limits/,$d'
expect_out "missing section: ## Limits" "a missing section is reported"

mutate bad_header 's/^| Layer | Country | Source | Search run | Status | Notes |/| Layer | Country | Source | Status | Notes | Search run |/'
expect_out "Sources header must be" "a reordered Sources header is reported"

# Wording inside inline code is not a claim.
mutate code_span 's/^- Variants searched: brindle/- Variants searched: `cleared` brindle/'
expect_status 0 "wording inside inline code is ignored"

# Several reports: each is checked, and one failure fails the run.
run "$good" "$tmp/pending.md"
expect_status 1 "one failing report fails the run"
expect_out "good.md: report check passed" "the passing report still reports"

run "$tmp/missing.md"
expect_status 1 "a missing file fails"

# The template carries every required part, so only placeholders fail it.
run "$template"
expect_status 1 "the unfilled template fails"
expect_out "placeholder left in" "the template's placeholders are reported"
expect_no_out "missing section" "the template has every required section"
expect_no_out "missing header field" "the template has every header field"
expect_no_out "missing the line saying" "the template has the disclaimer"

# Example reports shipped with the skill must pass.
for example in "$here"/../examples/*.md; do
  [[ -f "$example" ]] || continue
  run "$example"
  expect_status 0 "example $(basename "$example") passes"
done

if ((failures > 0)); then
  printf '%s test(s) failed\n' "$failures" >&2
  exit 1
fi
printf 'all check-report tests passed\n'
