# Beginner usability check

Run this check before visual direction work and again before presenting the direction for approval. The direction must stand on its own. It cannot depend on a previous direction or the designer's explanation.

The reviewer must not know the design rationale. Hide annotations, concept names, and explanatory notes, and show only what a real user would see. If a fresh human reviewer is unavailable, use a reviewer with fresh context and no access to the design notes, and record that limitation. Do not claim the product is proven intuitive until a suitable person completes the test.

## First look

Show the first useful screen for five seconds, then hide it. Ask:

1. What does this product help you do?
2. What would you look at or do first?
3. What do you expect to happen next?

Fail the check if the reviewer needs a spoken explanation, mistakes decoration or an optional offer for the main point, or cannot say what they would look at or do next. Looking and leaving is a valid answer when that is the visit.

## First use without help

- **No tour as a crutch.** If a first screen needs a guided tour, arrows or a step guide to be understood, the screen fails. Fix the screen. An optional walkthrough, below, shows a working screen in use; it never explains a broken one.
- **Open the real product, already filled.** The first open lands on the same home screen and navigation a returning user has. A clearly labelled sample shows the person what a finished result looks like. Offer Keep or Start empty, and change nothing real until Keep. Where a sample could be mistaken for a real record, such as in health or finance, use an empty state with one clear first action.
- **Ask for an account when saving matters.** Unless the requirements need it earlier, ask the first time the person saves something worth keeping. Ask softly, with a way to decline, and never before they have seen value.

Fail the first look if the reviewer can only explain the product after reading a tour or a guide.

## Introduction and walkthrough

These are two pieces with two jobs. The introduction makes the person feel that someone thought about them; it builds a connection and teaches nothing. The walkthrough teaches the main task; it carries no personality pitch. Never chain them into one long sequence.

### The introduction

This is optional, and suits a consumer product with a personal voice. Most professional tools skip it.

Take the tone from small products made by one person or a small team, where the first minute feels like being welcomed by the maker rather than processed by a form.

- **A short personal quiz,** two or three questions, each answered with one tap on a picture or a short option, each with a visible skip. Ask only what changes something the person will see straight away, such as the first screen's sample content, a default, or how the product addresses them. A question whose answer changes nothing is theatre; cut it. Show the effect: the first real screen reflects the answers.
- **A note from the maker,** on one screen: two or three sentences in the maker's own voice on why they built it and what they care about, signed with their name and, when they agree, a small photo or the mascot beside them. It reads like a person, not marketing. No feature list, no claims.
- **The note is laid out like a letter.** Everything shares one left edge, in this order: one greeting or caption, the letter, the sign-off, the signature, the printed name and role under the signature, then one full-width button at the bottom. Use one caption, not two. A handwriting face may carry the whole letter or only the signature. Either way, the page looks as if a perfectionist aligned it. Every element shares an edge with another, nothing floats, and nothing is rotated off the grid without a reason.
- **A visible button continues.** "Tap anywhere" is never the only way forward, on the note or on any other introduction screen. A hidden control reads as a broken screen.
- **The mascot's story, when there is one,** follows the brand kit's rules for beats and the greeting.
- **Short.** About 30 seconds, and the real product after one tap on Skip from any screen. Skip sits in the same corner on every screen.
- **No pressure.** No sign-up, permission request, or paywall inside it.

### The walkthrough

- **Optional and offered, never forced.** After the introduction, the first real screen offers it once in a small dismissible prompt, such as "Show me around · 30 s". It also stays available from help or settings, so it can be replayed. It never starts by itself.
- **One task, end to end.** It follows the main happy path from its first control to a finished result, on the real screens, such as "plan tonight's dinner, then see it on your list". It does not introduce features one by one, and it does not visit every tab.
- **Highlight the real control.** Each step dims the screen except the control the step is about, with one short line beside it that says what happens, not what the control is called. The spotlight moves with the flow from screen to screen, so the person sees how they would get there. When a step shows something the product built from the person's earlier choices, the line says what it was built from.
- **A visible Next button on every step,** in the same place, and a close or Skip control always visible beside it. A tap elsewhere may also continue, but it is never the only way forward. Skipping returns the person to exactly where they were. Five or six steps at most.
- **Hands off real data.** It runs on sample content, or it shows what a tap would do without saving it. Nothing it does needs undoing.
- **Accessible.** Each step is announced by screen readers in order, and focus moves to it. With reduced motion, the spotlight cuts between steps instead of travelling.

### Checks

- A fresh reviewer who skipped both still passes the first look and the main task.
- The introduction teaches nothing, and every quiz answer visibly changes the first real screen.
- The walkthrough shows one task from start to result, can be skipped from every step, returns the person to where they were, and leaves no real data behind.
- The two pieces appear separately, and the walkthrough runs only when the person chooses it.

## Main task

Give the reviewer one goal in everyday language. Do not tell them which control to use. Watch for:

- hesitation about where to start
- labels they do not understand
- choices that appear before they have enough information
- hidden gestures or controls
- an icon-only button they cannot name
- a result the product built for them that they cannot trace to their own choices
- uncertainty about whether an action worked
- dead ends or a need for coaching

The task passes when the reviewer reaches the intended result, understands what changed, and can say what they would do next.

## Mistake and recovery

Ask the reviewer to change, undo, cancel, or recover from one realistic mistake. Recovery passes when they find it, understand its effect, and return to a safe state without help.

## Content check

Read every visible sentence as someone who has never used this type of product.

- Use short, everyday words.
- Explain a necessary new term when it first appears.
- Name actions by their result and by what the person wants to do, not by the object they open. "Words in the layout" in [clean.md](clean.md) has the label rules.
- Remove text that does not help a decision or action.
- Do not rely on icons, color, or illustrations alone for essential meaning. A secondary action may be an icon without a label only when it passes the no-label test under "Icon-only buttons" in [clean.md](clean.md).
