---
name: ui-review
description: "Use for any work that changes what a person sees or how they interact with a UI: a new screen or state, a visible fix, copy, a value shown on screen, layout, theming or design tokens, a shared control, navigation, selection, keyboard or focus behavior, or motion. Run it before editing and again before calling the work done, including for one-line fixes and behavior changes with no styling. Works out the product's own identity, design system, platforms and requirements for each task, compares the full view before and after, and challenges it on hierarchy, cohesion, structure, actions, behavior and accessibility. Also use when asked to review or critique an existing interface. Skip internal changes with no effect on the user's experience. Not for creating a new design direction, which is `go-all-out-design` and runs only when the user invokes it by name."
---

# UI review

A change to an interface is finished when the whole view works for the person using it, not when the edited lines look right. This skill keeps one review method for every product and takes every visual decision from the product in front of you.

Run it twice: sections 1 to 4 before the first edit, sections 5 to 7 before you call the work done.

`implement` shapes the code, `bugfix` finds the cause of a defect, and `verify` sets the evidence standard and proves the data flow. This skill judges the visible result and the interaction. It authorizes nothing beyond the task: a request for a review only is read-only, and problems outside the task are reported, not fixed.

## 1. Decide whether it applies

Go by the effect on the person, not by the file type. Copy, data-driven states, interaction, keyboard behavior, motion, reusable controls, visual tokens and navigation all count. A wrong total is a UI change even when the fix is in a calculation.

An internal change that leaves the experience the same skips this review. Say so in one line and move on. If you are unsure, trace the change to what is rendered or announced.

Scale the effort to the risk:

| Change | Coverage |
| --- | --- |
| Small and local | The affected view, the state that changed, and the way back |
| Shared control, token or layout | Every consumer traced, and materially different uses sampled, each in its own product and theme |
| New screen, new flow or redesign | The complete journey, in every supported condition that applies |

## 2. Resolve the context, every time

Work this out fresh for each task. Keep it in the task, not in this skill, and never ask for a project profile file.

1. **Scope.** Name the product, package and surface from the request and the files involved. In a monorepo, resolve each affected application separately, even when the change is in one shared file.
2. **Direction.** Read the instructions that apply there, the design system or tokens, the approved assets, and two or three comparable views already in production. The user's explicit direction comes first, then the project's instructions and requirements, then its design system, then nearby patterns that work, then section 3.
3. **Intent.** Write down the person's task, their next decision, and what must stay true after the change.
4. **Conditions.** Find the platforms, inputs, window or viewport ranges, accessibility requirements, themes, languages and interaction states the product supports. Use only what applies.
5. **Tools.** Find how this project renders, tests and stores visual evidence.

When local guidance is silent, infer from nearby patterns that work, state any assumption that matters, and pick the option that is easy to reverse. A new project starts from its brief, its platform's conventions and accessible fundamentals. Treat example images as hypotheses about appearance, never as a source of business rules.

**Carry nothing over.** A palette, font, asset, navigation model, density, breakpoint or toolchain from another product is wrong here until this project's own files say otherwise. That includes products from earlier in the same session.

## 3. Defaults, when the project leaves room

These are the user's preferences. They fill gaps. They never override the brief, an established system, or a user need.

- Aim for a soft, premium, clean composition on a neutral canvas with the approved brand colors.
- Let one decision, or one coherent group, lead.
- Separate with alignment, negative space and short, useful headings before adding borders, containers or shadows. Do not round every surface by reflex.
- Keep necessary labels. Remove narration that repeats what the layout shows.
- Put frequent actions with the content they affect. Save strong emphasis for decisions that deserve it.
- Keep existing character art in its original styling, placed with intent and optically balanced.

Apply them with judgment. A dense professional tool may need tight rows. A safety-critical action may need explicit wording. A high-contrast theme may need strong edges. The principles travel between products. No visual template does.

## 4. Before editing

- Capture or inspect the full current view, not only the part you will change, with representative data that contains nothing sensitive. Record the data, viewport, theme and scroll position so the comparison later is like for like.
- Note the expected action, the secondary paths, what the view saves and for what scope, how it is dismissed, and how a person recovers from a mistake.
- A new surface has no baseline. Compare it with the task and the closest established pattern.
- For substantial design work, sketch a restrained refinement and a structural alternative with the same content. Choose by clarity, effort, identity, accessibility and continuity, and say why. If the user invoked `go-all-out-design`, follow its one-direction rule instead.

If the view cannot be rendered, say so now, and read the code for the states you cannot see. That view stays unverified.

## 5. After editing

Render the full affected view and compare it with the baseline under the same conditions. Then check the adjacent state and the return path, and the wider coverage from section 1.

Include what the product supports and the change could affect: themes, widths, input methods, zoom or larger text, long translations, overlays, scroll boundaries, and loading, empty, error and disabled states. Operate the interface as well as looking at it.

## 6. Challenge the result

Look at the result before rereading why it was built that way. Take each dimension on its own and try to find where it fails.

| Dimension | What to challenge |
| --- | --- |
| Hierarchy | What wins at a glance, and does it match the next decision? A collection or a comparison can be the focus. Does the hierarchy adapt when the state changes? |
| Cohesion and identity | Do colors, imagery, type, chrome and controls that are each correct compete when seen together? Are the product's distinctive details intact? |
| Structure and copy | Do spacing, alignment and density make relationships clear? Could a wrapper or label go without losing discoverability, scope, safety or consequences? |
| Actions and feedback | Is each action connected to what it changes? Are routine actions easy to reach and consequential ones deliberate? Can states be told apart without color? |
| Behavior and continuity | Can the person finish, cancel, recover and return? Check focus, selection, data integrity, permissions and secondary paths. |
| Accessibility and resilience | Measure contrast on the rendered surfaces against the standard that applies. Check target sizes, accessible names and values, focus order, keyboard or assistive input, reduced motion, clipping, and anything persistent UI covers. |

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
