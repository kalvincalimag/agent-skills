#!/usr/bin/env bash
# Checks a filled name-check report against the skill's report format and
# honesty rules.
#
# Usage: bash check-report.sh REPORT [REPORT ...]
#
# Fails on:
# - a missing or malformed header field (Date, Countries, Logo or character,
#   Confidence) or a missing "not legal advice" line;
# - a required section that is missing or empty;
# - a Sources row with an unknown layer, a country not in Countries, a status
#   other than no conflict, possible conflict, conflict, or not reached
#   ("pending" means the source was skipped), or no notes where notes are due;
# - a country in Countries without a trade mark register, business register,
#   app store, domain, and meaning row, no regional database or web and social
#   row, or no logo row when a logo or character is in scope;
# - a confidence level that breaks the fixed rules: any conflict makes it Low,
#   and any trade mark register not reached rules out High;
# - a closest hit without a link;
# - a claim that the name is cleared, safe to use, free to use, or without risk;
# - a template placeholder or comment left in.
# Fenced code blocks and inline code are not checked for wording.
set -uo pipefail

if (($# == 0)); then
  printf 'usage: bash check-report.sh REPORT [REPORT ...]\n' >&2
  exit 2
fi

total=0
for report in "$@"; do
  if [[ ! -f "$report" ]]; then
    printf '%s: file not found\n' "$report" >&2
    total=$((total + 1))
    continue
  fi
  awk -v file="$report" '
    function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }
    function issue(n, msg) { printf "%s:%d: %s\n", file, n, msg > "/dev/stderr"; issues++ }
    function issue0(msg) { printf "%s: %s\n", file, msg > "/dev/stderr"; issues++ }
    # Splits a Markdown table row into cells[1..k]; returns k.
    function cells_of(s, cells,    parts, k, i) {
      k = split(s, parts, "|")
      for (i = 2; i < k; i++) cells[i - 1] = trim(parts[i])
      return k - 2
    }
    function is_separator(s) { return s ~ /^\|[ \t:|-]+\|[ \t]*$/ }

    { sub(/\r$/, ""); L[NR] = $0 }

    END {
      n = NR
      layers_list = "trade mark register|regional database|business register|app store|domain|web and social|meaning|logo"
      split(layers_list, tmp, "|"); for (i in tmp) layer_ok[tmp[i]] = 1
      split("no conflict|possible conflict|conflict|not reached", tmp, "|"); for (i in tmp) status_ok[tmp[i]] = 1
      split("trade mark register|business register|app store|domain|meaning", per_country, "|")
      split("Confidence|Closest hits|Sources|Next step|Limits", required, "|")

      infence = 0
      for (i = 1; i <= n; i++) {
        if (L[i] ~ /^[ \t]*```/) { fenced[i] = 1; infence = !infence; continue }
        fenced[i] = infence
      }

      # Header fields, sections, wording, placeholders.
      title = 0; date = ""; countries = ""; logo = ""; conf = ""; disclaimer = 0; cur = ""
      for (i = 1; i <= n; i++) {
        if (fenced[i]) { if (cur != "") body[cur]++; continue }
        s = L[i]
        if (s ~ /^# Name check: /) title = i
        if (s ~ /^- Date: /) { date = trim(substr(s, 9)); date_line = i }
        if (s ~ /^- Countries: /) { countries = trim(substr(s, 14)); countries_line = i }
        if (s ~ /^- Logo or character: /) { logo = trim(substr(s, 22)); logo_line = i }
        if (s ~ /^- Confidence: /) { conf = trim(substr(s, 15)); conf_line = i }
        if (tolower(s) ~ /not legal advice/) disclaimer = 1
        if (s ~ /^## /) { cur = trim(substr(s, 4)); section[cur] = i; continue }
        if (s ~ /^# /) { cur = ""; continue }
        if (cur != "" && trim(s) != "") body[cur]++

        t = s; gsub(/`[^`]*`/, "", t)
        if (t ~ /<!--/) issue(i, "template comment left in")
        u = t
        while (match(u, /<[^>]+>/)) {
          ph = substr(u, RSTART, RLENGTH)
          if (ph !~ /^<https?:\/\//) issue(i, "placeholder left in: " ph)
          u = substr(u, RSTART + RLENGTH)
        }
        lt = tolower(t)
        if (lt ~ /(^|[^a-z])cleared([^a-z]|$)/ || lt ~ /safe to use/ || lt ~ /free to use/ || lt ~ /(^|[^a-z])no risk([^a-z]|$)/)
          issue(i, "claims the name is cleared, safe, free to use, or without risk; say how confident instead")
      }

      if (!title) issue0("missing title line: # Name check: <name>")
      if (date == "") issue0("missing header field: - Date:")
      else if (date !~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) issue(date_line, "Date is not YYYY-MM-DD: " date)
      if (countries == "") issue0("missing header field: - Countries:")
      else {
        k = split(countries, cs, ",")
        for (j = 1; j <= k; j++) {
          cc = trim(cs[j])
          if (cc !~ /^[A-Z][A-Z]$/) issue(countries_line, "country is not a two-letter code: " cc)
          else in_scope[cc] = 1
        }
      }
      if (logo == "") issue0("missing header field: - Logo or character:")
      else if (logo != "yes" && logo != "no") issue(logo_line, "Logo or character is not yes or no: " logo)
      if (conf == "") issue0("missing header field: - Confidence:")
      else if (conf != "High" && conf != "Medium" && conf != "Low") issue(conf_line, "Confidence is not High, Medium, or Low: " conf)
      if (!disclaimer) issue0("missing the line saying this is not legal advice")

      for (j = 1; j in required; j++) {
        name = required[j]
        if (!(name in section)) issue0("missing section: ## " name)
        else if (!body[name]) issue(section[name], "empty section: ## " name)
      }

      # Sources table.
      rows = 0; has_conflict = 0; tm_unreached = 0
      if ("Sources" in section) {
        header = 0
        for (i = section["Sources"] + 1; i <= n && L[i] !~ /^## /; i++) {
          if (fenced[i] || L[i] !~ /^\|/) continue
          if (is_separator(L[i])) continue
          k = cells_of(L[i], c)
          if (!header) {
            header = 1
            if (k != 6 || c[1] != "Layer" || c[2] != "Country" || c[3] != "Source" || c[4] != "Search run" || c[5] != "Status" || c[6] != "Notes")
              issue(i, "Sources header must be: | Layer | Country | Source | Search run | Status | Notes |")
            continue
          }
          rows++
          if (k != 6) { issue(i, "Sources row has " k " cells, want 6"); continue }
          layer = c[1]; country = c[2]; status = c[5]; notes = c[6]
          if (!(layer in layer_ok)) issue(i, "unknown layer: " layer)
          if (country != "all" && !(country in in_scope)) issue(i, "country not in Countries: " country)
          if (c[3] == "") issue(i, "source is empty")
          if (status == "pending") issue(i, "source still pending: " c[3])
          else if (!(status in status_ok)) issue(i, "unknown status: " status)
          if ((status == "not reached" || status == "possible conflict" || status == "conflict") && (notes == "" || notes == "-"))
            issue(i, "a " status " row needs notes saying what was found or why")
          if (status != "not reached" && status != "pending" && (c[4] == "" || c[4] == "-"))
            issue(i, "a searched source needs the search run")
          covered[layer, country] = 1
          seen_layer[layer] = 1
          if (status == "conflict") has_conflict = 1
          if (layer == "trade mark register" && status == "not reached") tm_unreached = 1
        }
        if (!rows) issue(section["Sources"], "no source rows")
        else {
          for (c0 in in_scope)
            for (j = 1; j in per_country; j++)
              if (!((per_country[j], c0) in covered)) issue0("no " per_country[j] " row for " c0)
          if (!("regional database" in seen_layer)) issue0("no regional database row")
          if (!("web and social" in seen_layer)) issue0("no web and social row")
          if (logo == "yes" && !("logo" in seen_layer)) issue0("no logo row, but a logo or character is in scope")
        }
      }

      if (has_conflict && conf != "" && conf != "Low") issue(conf_line, "a source shows a conflict, so Confidence must be Low")
      if (tm_unreached && conf == "High") issue(conf_line, "a trade mark register was not reached, so Confidence cannot be High")

      # Closest hits.
      hits = 0
      if ("Closest hits" in section) {
        none = 0; header = 0
        for (i = section["Closest hits"] + 1; i <= n && L[i] !~ /^## /; i++) {
          if (fenced[i]) continue
          if (trim(L[i]) == "None found.") none = 1
          if (L[i] !~ /^\|/ || is_separator(L[i])) continue
          if (!header) { header = 1; continue }
          hits++
          if (L[i] !~ /https?:\/\//) issue(i, "closest hit has no link")
        }
        if (!none && !hits && body["Closest hits"]) issue(section["Closest hits"], "list the closest hits in a table, or write None found.")
      }

      if (issues) { printf "%s: report check failed with %d issue(s)\n", file, issues > "/dev/stderr"; exit 1 }
      printf "%s: report check passed: %d source row(s), %d closest hit(s)\n", file, rows, hits
    }
  ' "$report" || total=$((total + 1))
done

((total == 0))
