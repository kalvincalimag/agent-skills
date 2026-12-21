# Product design review

Judge the real artifact at its target size with realistic content and annotations hidden.

## Scoring

- **0, Missing.** Broken, absent, or confusing.
- **1, Weak.** Partly usable but needs coaching, prior knowledge, or substantial revision.
- **2, Strong.** Clear, coherent, and ready for serious review.
- **3, Excellent.** Unusually thoughtful without adding effort or confusion.

A full design has no applicable category below 2. Understanding, ease of use, interface text, and recovery should reach 3 before extra visual or interactive polish matters.

## Beginner gate

These caps apply whatever the visual quality, animation, or novelty.

- If a fresh reviewer cannot say what the product does and what to look at or do first, Product understanding scores 1 at most.
- If they cannot complete the common task without coaching, Ease of use scores 1 at most.
- If an essential action depends on discovering a gesture, Controls and interaction scores 1 at most.
- If labels assume unexplained product or technical knowledge, Interface text scores 1 at most.
- If they cannot explain what changed or recover from a mistake, Feedback and recovery scores 1 at most.
- If there was no fresh review, mark beginner usability as unverified instead of passing it.

## Categories

Score them in this order and fix failures before moving on.

### 1. Product understanding

- The first screen makes the product's purpose and benefit clear.
- What the person came for is obvious without instructions, and so is the next action when there is one.
- The product assumes no prior industry or technical knowledge.
- Anything the product built automatically says what it was built from, on the screen where it appears, and each line of a generated list can show its own reason.
- An AI feature shows one obvious action, with its limits already filled in as plain facts.
- An introduction or walkthrough, when present, passes the checks under "Introduction and walkthrough" in [novice-usability.md](novice-usability.md).

### 2. Ease of use

- The common path has no avoidable step, field, decision, or wait.
- When the person came to act, one action leads. When they came to look, no optional action outweighs the content.
- Defaults reduce work and stay easy to review or change.
- Progress and context survive interruptions.

### 3. Interface text

- Labels use short, everyday words, and buttons say what will happen.
- New ideas are explained when they first appear.
- Instructions, validation, errors, and empty states help the user act.

### 4. Feedback and recovery

- Every action gets immediate, understandable feedback, as the response loop in [aliveness.md](aliveness.md) describes.
- The user can tell what changed and whether it was saved.
- Mistakes can be corrected, undone, retried, or cancelled, and errors name the next useful action.

### 5. Information and navigation

- Each screen has one clear purpose, and importance is clear through order, spacing, size, and contrast.
- The user knows where they are and how to continue or go back.
- Secondary controls do not compete with the main task.
- Selecting a day, item, or filter shows its contents at once on the same screen.

### 6. Identity and recognition

- The screens pass the identity check and approval check in [house-style.md](house-style.md).
- Logo, color, type, shape, icons, imagery, and voice feel related, and the product does not look like an unchanged component kit.
- The name and logo stay understated while the product work carries the identity.
- Placeholder identity work is marked, and a mascot, when used, has a useful recurring role.

### 7. Controls and interaction

- Controls look actionable and behave familiarly.
- Essential actions have a visible tap, click, or keyboard path.
- Every icon-only button passes "Icon-only buttons" in [clean.md](clean.md): a newcomer can name it without a label, it has an accessible name, and a destructive one cannot fire by accident.
- Each action has one home, and a settings screen repeats no create action.
- Focus, pressed, selected, disabled, and keyboard behavior are covered where relevant, and hover on pointer devices.
- Phone app screens follow [native-feel.md](native-feel.md):
  - each choice uses the control that matches it;
  - menus and options open as bottom sheets, or all in the product's one other pop-up style, as "One pop-up style" in [clean.md](clean.md) describes;
  - lists, switches, navigation buttons and date strips follow the platform.
- Signature elements the user likes are kept.

### 8. Motion and polish

- The interface is clean, consistent, and suits the audience.
- Every animation passes the gate in [aliveness.md](aliveness.md) and uses its timing and easing.
- Navigation follows "Fluid navigation" in [aliveness.md](aliveness.md): persistent elements hold still, content changes in place, and nothing blocks input.
- Reduced-motion behavior is complete.
- Spacing is measured, not eyeballed: no element sits outside its parent's padding, matching sides have matching padding, and no line ends with a single orphan word.
- Toasts, custom floating buttons and sign-in buttons are finished to system quality, as "Small parts, finished" in [clean.md](clean.md) describes.
- Charts follow [charts.md](charts.md).

### 9. States and worst-case content

- The main journey is designed from entry through success and return use.
- The states and the worst-case content check in [design-direction.md](design-direction.md) pass on every screen.

### 10. Accessibility and context

- Ordinary text, including secondary actions, generally meets 4.5:1 on its rendered surface. Contrast, text size, target size, focus order, and keyboard access meet the platform standard.
- Meaning does not depend on color, sound, motion, or gesture alone.
- The design supports the expected input methods and one-handed use when relevant.

### 11. Trust and control

- Cost, privacy, permissions, destructive effects, and data use are explained before commitment.
- The user can review, correct, cancel, undo, export, or recover where appropriate.
- The design uses no hidden choices or false urgency.
- An edit that could reach a shared original asks for its scope, defaults to the narrowest, and shows what each choice affects.
- A warning glyph or warning colour on content marks only a clash with something the person told the product.
- A paywall for one product follows "A paywall for one product" in [clean.md](clean.md), with the store's own price string and no invented social proof.

### 12. Implementation and performance

- The working result matches the approved design and content, with realistic data rather than a staged example.
- Layout stays stable and feedback is immediate.
- Broken links, errors, clipping, overflow, and avoidable delays are fixed.

### 13. Fun and lightness

- Every screen passes the chore test in [fun.md](fun.md), or its record says why no fun move fits.
- Where there was a chore, the action itself became easier or more satisfying. A screen with no chore passes with nothing added.
- No fun move breaks the guardrails in [fun.md](fun.md): it stays fast, clear, honest, accessible and free of pressure.
- Where pictures help the choice, setup and choice screens show the real things, as "Turn forms into pictures" in [fun.md](fun.md) describes, not rows of labels and values.

### 14. Calm and clean

- Resting screens are calm for their kind. The measures in [clean.md](clean.md) are a diagnostic for finding busy screens, and a missed number alone does not lower the score.
- Each screen has one lead element or group, and its identity comes from one signature element, not several competing blocks.
- Type follows "Soft type" and icons follow "Soft icons" in [clean.md](clean.md) on every screen, and leading icons, where used, are aligned. In each group one line leads, and what matters still stands out in a blurred screenshot.
- Any full-screen color or item color follows "Color with a job" in [house-style.md](house-style.md): one hue on a rare screen, and an item's color only behind its picture and the same everywhere.
- A resting screen carries no more text than its task needs: labels, numbers, pictures and structure carry the workflow.
- No action is camouflaged against its background, and no picture is cropped by a mask, ring or card edge.
- Every screen passes "Align and balance" in [clean.md](clean.md):
  - one left edge inside each card or sheet, and one side margin;
  - symmetric alternatives;
  - no dead space or floating cards;
  - no clipped text;
  - empty states on the filled state's grid.
- Labels pass "Words in the layout": no look-alike options, no empty placeholder rows, disclaimers as brief as their duty allows, consent as a line where a line does the job, "None" last, and whole words that name the person's intent.
- A step-by-step task view shows one step at a time with visible progress, as [clean.md](clean.md) describes.

## Interaction gate

For an interactive product, static screens can support review but cannot prove interaction. Each important action must show its response loop, quiet or not. Decorative animation does not count. If the design tool cannot demonstrate an important behavior, build a small working prototype for that part, after the beginner gate passes.

Then run [adversarial-review.md](adversarial-review.md), and report as [design-direction.md](design-direction.md) describes.
