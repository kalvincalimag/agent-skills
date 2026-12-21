---
name: name-check
description: Use when one to three finalist names for a product, app, company, or mascot need a manual check of how confident the user can be that each is original and legally safe to use in Southeast Asia, or before launching or filing under a name there. Asks the user for the names first, then checks each one source by source. Covers national trade mark registers with exact, fuzzy, sound-alike, and translated variants; ASEAN TMview, the ASEAN IP Register, the WIPO Global Brand Database, and Madrid Monitor; business and company registers; the App Store and Google Play by country; domains; web and social presence, including famous marks one sound away; meaning and pronunciation in local languages; and logo marks. Writes a dated report per name with each source's status, the closest hits, a high, medium, or low confidence level, and the next step. Not for brainstorming or screening long lists of names, and not legal advice or a clearance opinion.
---

# Name check

This skill tells the user how confident they can be that a name is original and safe to use in the countries they will sell in. It is a desk check by hand, source by source. It is not a clearance opinion. Only a national office's examination, an IP lawyer, and in the end a registration give more certainty than this.

It runs after names are brainstormed and screened. A naming skill makes candidates and drops names whose domains, handles, or store titles are taken. Hosted name checkers cover the US, EU, and UK registers. None of them searches the Southeast Asian registers, which is the gap this skill fills. With more than three names, screen first and come back with the finalists.

Read [references/global.md](references/global.md) and [references/regions/southeast-asia.md](references/regions/southeast-asia.md) before the first search. Read the country file in `references/countries/` for each country in scope. Read [references/variants.md](references/variants.md) before building the search list and [references/nice-classes.md](references/nice-classes.md) before picking classes.

## Rules

These hold for every check. The report checker enforces the ones it can.

- **Never say a name is cleared, safe, or free to use, and never give legal advice.** Say how confident the user can be, and why.
- **Unknown is never "no conflict".** A source you could not search, or searched only in part, is `not reached`, with the reason.
- **Never bypass a CAPTCHA, a sign-in, a paywall, or a bot check.** Ask the user to solve it in their own browser, then continue there. If they cannot, mark the source `not reached`.
- **Create no accounts, buy nothing, file nothing, and contact nobody.** Paid official searches and filings are next steps for the user.
- **Use public pages only.** Use the official search first. Use a third-party mirror only when the official search is blocked, and label the row as a mirror. Do not call a site's undocumented internal API.
- **Read the results, do not just count them.** A search with 500 hits is `checked` only after you have read every hit in the relevant classes. If you read only part, say which part.
- **Record each search so it can be re-run**, with the query, the filters, and the date.
- **Keep an unannounced name off third-party services unless the user agrees.** Official registers are fine. A hosted checker or AI service may keep what you type.

## 1. Ask for the names and the scope

Start by asking the user for the names to check. Ask even when a likely name is in view, such as in project notes, a brainstorm, or earlier in the conversation. If the request already names them, repeat them back and ask the user to confirm. Never check a name the user has not confirmed.

Ask everything in one message:

1. **The names**, one to three, written exactly as they will appear, with capitals and spaces, and how each is said aloud.
2. **What each name is for**: an app, a company, a product, a mascot or character, or more than one.
3. **What it will be used on.** Propose classes from [references/nice-classes.md](references/nice-classes.md) and ask the user to confirm them.
4. **Countries.** List the countries this skill covers and ask which apply. The default is the countries the user will sell in.
5. **Logo or character art.** Ask whether one exists or will exist. If yes, logo marks are in scope.
6. **Variants already in use**, such as a short form, a local spelling, or a version in another script.

Wait for the answers. If a country has no file in `references/countries/`, say it is not covered yet. Offer to research one in the same shape, with every official link opened live, before checking it.

## 2. Plan the searches

1. Build the variant list for each name with [references/variants.md](references/variants.md). Include the famous marks one sound away.
2. Copy [report-template.md](report-template.md) to one report per name, named `YYYY-MM-DD-name-check-<name>.md`.
3. Fill the Sources table before searching, with one row per source from the global, region, and country files, each with the status `pending`. The checker rejects `pending`, so no source can be skipped silently.

## 3. Search each source

Work from broad to narrow, so the regional databases show where to dig.

1. Regional and global trade mark databases: the ASEAN IP Register, ASEAN TMview, TMview, the WIPO Global Brand Database, and Madrid Monitor.
2. Each national trade mark register in scope, with every variant.
3. Famous marks one sound away, in the Global Brand Database.
4. Business and company registers.
5. The App Store and Google Play, by country.
6. Domains, the `.com` and each country ending.
7. Web and social presence.
8. Meaning and pronunciation in each main local language.
9. Logo marks, when a logo or character is in scope.

Use a browser you can drive for the searches. When a source needs the user's sign-in or a CAPTCHA, ask the user to open it in their own browser and either run the search there or let you continue in their session.

Give every source one status:

| Status | Use when |
| --- | --- |
| `no conflict` | The search ran in full and nothing identical or confusingly similar appeared in the chosen classes or a related field. |
| `possible conflict` | A hit could draw an objection: one letter or one sound apart, the same word in an adjacent class, the same name in a different field, or an awkward meaning. |
| `conflict` | An identical or near-identical live mark in the same or a closely related class, a same-name app in the same field, a famous mark one sound away in a related field, or an offensive meaning in a main language. |
| `not reached` | The source was not searched, or only in part. Give the reason, such as a CAPTCHA, a sign-in, a block, an outage, or no public search. |

Add every hit that could matter to Closest hits, with its owner, classes, countries, status, and a link.

## 4. Judge confidence

| Level | Means |
| --- | --- |
| High | Every national register in scope was searched and shows `no conflict`. Nothing elsewhere is worse than `possible conflict`, and any such hit is in an unrelated field. No famous mark is one sound away, and the meaning was checked in each main language. |
| Medium | No `conflict` anywhere, but a national register is `not reached`, or a `possible conflict` sits in the chosen classes or a related field. |
| Low | Any `conflict`, or most trade mark sources `not reached`. |

Two rules are fixed, and the checker enforces them. Any `conflict` makes the level Low. Any national register that is `not reached` rules out High.

Give the reasons that set the level, naming the hits and the gaps. Where a guardrail would lower a risk, propose it. Examples are using the name only beside its artwork, keeping a mascot name out of store listings, or filing the name with its logo. Say what would change the level.

## 5. Write and check the report

1. Fill every section of the report. Date it, so it can be filed in a project's knowledge base.
2. Save it where the project keeps research, following that project's rules. If there is no such place, ask the user where.
3. Run `bash check-report.sh <report>` from this skill's folder, and fix every issue it lists.
4. Reply to the user with each name's level, the reasons, the closest hits, the sources not reached, and the next step. Then ask what they want to do.

## 6. The next step

The usual next step for a name the user keeps:

1. Order the national office's official search where it offers one, or a local IP firm's search, for the chosen classes.
2. File soon after. Most countries in scope give the mark to whoever files first, and the filing date sets priority.
3. Use an IP lawyer for a filing that matters, and for any `possible conflict` with a large owner.

Link the office's own fee page. Never quote a fee from memory.

## Add a country or a region

Copy an existing country file and keep its headings. Open every official link live and record the date in the Opened column. Add the country to its region file. Run `bash tests/test-references.sh`. A new region gets its own file in `references/regions/`, in the same shape as the Southeast Asia file.
