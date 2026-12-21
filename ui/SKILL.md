---
name: ui
description: "Use for all work on what a person sees or how they interact with a UI, in any product: a one-line visible fix, copy, a value shown on screen, layout, theming or design tokens, a shared control, navigation, selection, keyboard or focus behavior, motion, a new screen or state, a redesign, or the design of a new app, site or screen from scratch. Run it before editing and again before calling the work done. Picks the depth: a quick before-and-after check for small changes, two compared options for larger ones, and a full design process for a new product, a redesign, or a request to go all out. Follows the product's own identity, design system, platform and requirements, and uses the backup house style only where they are silent. Also use to review or critique an existing interface. Skip internal changes with no effect on the user's experience. Not for designing a mascot, which is `mascot-design`, or a logo, app icon or store images, which is `brand-kit`."
---

# UI

An interface is finished when the whole view works for the person using it, not when the edited lines look right. This skill keeps one method for every product and takes every visual decision from the product in front of you.

Run it twice: sections 1 to 4 before the first edit, sections 5 to 7 before you call the work done.

`implement` shapes the code, `bugfix` finds the cause of a defect, and `verify` sets the evidence standard and proves the data flow. This skill owns the visible result and the interaction. It authorizes nothing beyond the task, and problems outside the task are reported, not fixed.

## 1. Pick the level

Go by the effect on the person, not by the file type. Copy, data-driven states, interaction, keyboard behavior, motion, reusable controls, visual tokens and navigation all count. A wrong total is a UI change even when the fix is in a calculation.

An internal change that leaves the experience the same skips this skill. Say so in one line and move on. If you are unsure, trace the change to what is rendered or announced.

| Level | When | What to do |
| --- | --- | --- |
| **Check** | A fix or a small, local change | This file only. Cover the affected view, the state that changed, and the way back. |
| **Change** | A new view or state, a shared control or token, or a substantial change to an existing product. Also one view in a product that has no style yet. | This file, plus the two options in section 4 when the design work is substantial. Trace every consumer of anything shared, and sample materially different uses, each in its own product and theme. Read [references/house-style.md](references/house-style.md) when the project has no design system. |
| **Full design** | A whole new product, app or site, a redesign or new visual direction, or the user asks for it, such as "go all out" | Read [references/design-direction.md](references/design-direction.md) and follow it. It stops for the user's approval. Cover the complete journey in every supported condition. |
| **Review only** | The user asks for a critique and no change | Read-only. For one view, use sections 2 and 6. For a product or a journey, follow "Review an existing product" in [references/adversarial-review.md](references/adversarial-review.md). |

Take the lowest level that covers the request. Never raise a fix or a single view to a full design on your own. If the work seems to need one, say why and let the user choose. When the user has decided on design feedback for a built product, use **Change** and follow "Apply design feedback to a built product" in [references/design-direction.md](references/design-direction.md).

At any level, open one of these only when the work touches its subject, and only for what the project leaves open: [clean.md](references/clean.md) for a busy screen, [native-feel.md](references/native-feel.md) for a phone app, [aliveness.md](references/aliveness.md) for motion and gestures, [charts.md](references/charts.md) for a chart, [novice-usability.md](references/novice-usability.md) for first use.

## 2. Resolve the context, every time

Work this out fresh for each task. Keep it in the task, not in this skill, and never ask for a project profile file.

1. **Scope.** Name the product, package and surface from the request and the files involved. In a monorepo, resolve each affected application separately, even when the change is in one shared file.
2. **Sources.** Read the instructions that apply there, the design system or tokens, the approved assets, and two or three comparable views already in production.
3. **Intent.** Write down what the person came to see or do in this state, and what must stay true after the change. Ask whether they can succeed by looking and leaving. If so, that content is the focus, no action has to lead, and optional choices stay open and quiet. If they came to act, their next decision leads. Browsing or discovery leads when they asked for it. True urgency, a necessary warning and a deliberately promotional page keep their prominence.
4. **Conditions.** Find the platforms, inputs, window or viewport ranges, accessibility requirements, themes, languages and interaction states the product supports. Use only what applies.
5. **Tools.** Find how this project renders, tests and stores visual evidence.

When sources conflict, this order decides, at every level and in every reference file:

1. Requirements, the person's needs, accessibility, safety and platform limits.
2. The user's explicit direction for this task, then the taste recorded in the project's notes.
3. The product's own instructions, design system and approved brand material: tokens, components, type, imagery and density. A redesign replaces these only where the user asked for that.
4. Nearby patterns in production that work.
5. The preferences in section 3, then [references/house-style.md](references/house-style.md).

When local guidance is silent, infer from nearby patterns that work, state any assumption that matters, and pick the option that is easy to reverse. A new project starts from its brief, its platform's conventions and accessible fundamentals. Treat example images as hypotheses about appearance, never as a source of business rules.

**Carry nothing over.** A palette, font, asset, navigation model, density, breakpoint or toolchain from another product is wrong here until this project's own files say otherwise. That includes products from earlier in the same session. A reference supplied for this task guides this task: take the qualities it was supplied for, not its incidental styling, and do not turn it into a default.

## 3. Preferences, when the project leaves room

These are the user's preferences, and the one source for the backup style. They fill gaps. They never override the brief, an established system, or a user need. Where a reference file seems to disagree with them, they win.

- Aim for a soft, premium, clean composition on a neutral canvas with the approved brand colors.
- Let one thing lead: the content the person came for, their next decision, or one coherent group.
- Separate with alignment, negative space and short, useful headings before adding borders, containers or shadows. Do not round every surface by reflex.
- Give space on purpose: close within a group, wider between decisions. Padding is emphasis too, so a roomy optional action can outweigh the content.
- Keep necessary labels. Remove narration that repeats what the layout shows.
- Put frequent actions with the content they affect. Save strong emphasis for decisions that deserve it.
- Keep existing character art in its original styling, placed with intent and optically balanced.

Apply them with judgment. A dense professional tool may need tight rows. A safety-critical action may need explicit wording. A high-contrast theme may need strong edges. The principles travel between products. No visual template does.

**Read the reference files as defaults.** Their measurements, word counts, sizes and component treatments, such as cards, shadows, corners, pills and button fills, are heuristics and worked examples. A missed number is a reason to look closer, not a failure. Accessibility, platform rules, safety, honesty, recovery and the project's own requirements stay firm.

## 4. Before editing

- Capture or inspect the full current view, not only the part you will change, with representative data that contains nothing sensitive. Record the data, viewport, theme and scroll position so the comparison later is like for like.
- Note the expected action, the secondary paths, what the view saves and for what scope, how it is dismissed, and how a person recovers from a mistake.
- A new surface has no baseline. Compare it with the task and the closest established pattern.
- For substantial design work, sketch a restrained refinement and a structural alternative with the same content. In each, take away the loudest optional element. If the view serves the visit better without it, remove it or quieten it. Choose one by clarity, effort, identity, accessibility and continuity, and say why. At the full design level, make this comparison in words, then build one direction.

If the view cannot be rendered, say so now, and read the code for the states you cannot see. That view stays unverified.

## 5. After editing

Render the full affected view and compare it with the baseline under the same conditions. Then check the state right after the action, the adjacent state and the return path, and the wider coverage from section 1.

Include what the product supports and the change could affect: themes, widths, input methods, zoom or larger text, long translations, overlays, scroll boundaries, and loading, empty, error and disabled states. Operate the interface as well as looking at it.

## 6. Challenge the result

Look at the result before rereading why it was built that way. Start with the full view, without annotations, at thumbnail size and then at target size. Say what draws the eye first and what the screen seems to want from the person. If that is not what they came for, the hierarchy fails, however tidy the parts are.

Then take each dimension on its own and try to find where it fails.

| Dimension | What to challenge |
| --- | --- |
| Hierarchy | What wins at a glance, and does it match the intent from section 2? A collection or a comparison can be the focus. Does the hierarchy adapt when the state changes? |
| Cohesion and identity | Do colors, imagery, type, chrome and controls that are each correct compete when seen together? Hide the imagery to expose stray interface colors, then restore it and judge the whole. Colors that carry meaning or data stay. Are the product's distinctive details intact? |
| Structure and copy | Do spacing, alignment and density make relationships clear? Inspect the closest edges and the largest gaps, including around artwork, an enlarged selection and persistent navigation. Could a wrapper or label go without losing discoverability, scope, safety or consequences? |
| Actions and feedback | Is each action connected to what it changes? Are routine actions easy to reach and consequential ones deliberate? After the person moves to another item or view, do the message, Undo and focus still belong to the item they acted on, and say which one? Can states be told apart without color? |
| Behavior and continuity | Can the person finish, cancel, recover and return? Check focus, selection, data integrity, permissions and secondary paths. |
| Accessibility and resilience | Measure contrast on the rendered surfaces against the standard that applies: generally 4.5:1 for ordinary text, including links and secondary actions, and 3:1 for large text and the parts of a control people need to see. Check target sizes, accessible names and values, focus order, keyboard or assistive input, reduced motion, clipping, and anything persistent UI covers. |

For each failure, write the location, the impact, the correction and the retest. A preference with no effect on the person is not a failure.

## 7. Correct, recapture, sign off

Fix failures that are in scope at their source: the shared token or component when that is where the fault is, not an override on one screen. Capture again, check the neighbors the fix could reach, and run the relevant tests.

A passing build or a refreshed snapshot does not prove visual quality. Any of these prevents sign-off:

- a required view that was never rendered;
- a core action someone cannot reach;
- a hidden consequence;
- an unresolved regression.

If tooling is blocked, name the gap and continue the work that does not depend on it.

Report briefly: what was compared and under which conditions, each check that matters as **passed**, **failed** or **unverified**, assumptions, and problems left out of scope. Leave out dimensions that did not apply.
