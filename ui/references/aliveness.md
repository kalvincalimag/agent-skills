# Motion and feedback

Read this only after the plain journey passes the beginner check.

Aliveness means the product responds clearly and pleasantly when the user acts. It does not mean loud, unusual, or heavily animated. The best animation is often none. Most candidate animations should fail the gate below.

The gate, timing, easing, gesture, and review rules adapt Emil Kowalski's skills (github.com/emilkowalski/skills, MIT License, copyright (c) 2026 Emil Kowalski), including the principles they distill from Apple's design talks.

## Keep the clear path

Do not replace a familiar button, label, or navigation pattern with a gesture or metaphor the user must discover. Drag, swipe, flip, scrub, voice, and other expressive inputs may be added when they make the task faster or clearer. Keep a visible tap or click option for every essential action. If the expressive version needs instructions and the familiar one does not, the familiar one is the main path.

## The response loop

For an important action, show this loop. Do not add steps to manufacture interaction.

1. **Invitation.** The control looks actionable and its label says what it does.
2. **Action.** The user acts through a familiar control or an optional shortcut.
3. **Response.** The product acknowledges the action at once, on press rather than on release. During a drag, slider, or swipe, the interface tracks the finger one to one the whole way, not only at the end.
4. **Result.** The user can see what changed and why it matters.
5. **Recovery.** The user can correct, undo, retry, or continue.

Never lock input during a transition. A user who acts mid-animation interrupts it, and the motion continues from where the element is on screen.

## Decide whether it moves

Every animation passes three questions, in order. Record the answers for the review.

1. **How often will the user see it?**

   | Frequency | Decision |
   | --- | --- |
   | 100+ times a day, such as tab switches and core navigation | Continuity only, as "Fluid navigation" below describes: nothing slides whole screens, and the first content shows within about 150 ms |
   | Keyboard shortcuts | No animation |
   | Tens of times a day, such as list rows and frequent toggles | Opacity or color only, 150 ms or less, or none |
   | Occasional, such as sheets, menus, dialogs, and toasts | Standard animation |
   | Rare, such as first use, empty states, success, and completion | Delight allowed. The screen's one surprise lives here. |

2. **What is its purpose?** Name one: feedback, spatial consistency (showing where something came from or went), state indication, preventing a jarring change, or explanation in onboarding and marketing. Delight counts only in the rare tier. "It looks good" is not a purpose.
Fun that is not motion, such as direct manipulation, live previews, voice and character reactions, follows [fun.md](fun.md).

3. **Does it move data the user is reading or acting on?** Charts, tables, amounts, and counts do not move for style. Animate a number only when its value changes because of the user's action, from the old value to the new one.

## Timing and easing

Set every curve and duration explicitly, in prototypes and in code. Tool defaults are too weak.

| Element | Duration |
| --- | --- |
| Press feedback | 100 to 160 ms |
| Tooltips and small popovers | 125 to 200 ms |
| Menus and selects | 150 to 250 ms |
| Sheets, drawers, and dialogs | 200 to 500 ms, the larger the surface the longer |
| Marketing and explanation | Longer when the explanation needs it |

Keep interface animation under 300 ms unless a large surface needs more.

- **Entering or leaving:** a strong ease-out, such as `cubic-bezier(0.23, 1, 0.32, 1)`. It moves at once, which reads as responsive.
- **Moving on screen:** a strong ease-in-out, such as `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Sheets and drawers:** an iOS-like curve, such as `cubic-bezier(0.32, 0.72, 0, 1)`.
- **Color changes:** a plain ease. **Constant motion, such as a progress bar:** linear.
- **Never ease-in on interface motion.** It delays the first frames, the moment the user watches most.
- **Springs** for gestures and anything the user can interrupt, because a spring continues from its current speed. Default to no bounce. Use a bounce of 0.1 to 0.3 only for physical, momentum-driven moves, such as drag to dismiss, or a playful direction's one surprise.

## Shape of the motion

- **Press feedback.** Every pressable element answers the press. On touch, a scale of 0.95 to 0.98 works well. In a dense or pointer-driven tool, a change of tone is enough. A floating glass control, such as a round main-action button, may instead swell slightly and brighten, as the platform's glass controls do.
- **Nothing appears from nothing.** Start entrances at a scale of 0.9 to 0.97 with zero opacity, never at scale 0.
- **Grow from the trigger.** Menus, popovers, and anchored sheets grow from the control that opened them. Centered dialogs stay centered.
- **Leave the way it came.** A surface exits along the path it entered.
- **Slow where the user decides, fast where the system responds.** A hold to confirm a destructive action fills over about 2 s, linear. Release snaps back in about 200 ms.
- **Stagger groups lightly.** 30 to 80 ms between items, never blocking input. Stagger only what is visible at first. On a list the user opens many times a day, the first item lands within about 150 ms and the last within about 500 ms.
- **Bridge crossfades.** When a crossfade shows two objects overlapping, add a slight blur, about 2 px, during the change so it reads as one object changing.
- **Match the identity.** The motion's character follows the metaphor and voice. A playful direction can be bouncier, and a dense tool stays crisp. Expressive motion belongs to the screen's one surprise.

## Fluid navigation

Fluid, or liquid, motion means the interface reads as one continuous object that reshapes itself, rather than a series of separate screens swapped in. The first rule: containers persist, contents change. An element present before and after a change, such as the tab bar, a header capsule, a page title's position, or a signature band, stays in place and only its contents change. Nothing that persists leaves and re-enters.

- **Tab switch.** The selected-tab indicator glides to the new tab and stretches slightly along the way, about 250 to 300 ms on a spring with no bounce; the icons it passes over may swell a little, as if seen through a lens. The old tab's content leaves at once, within a frame or two, so two screens never show through each other. The new tab then assembles in reading order: the title within about 150 ms, then each section 50 to 80 ms after the one above it, each fading in as it rises a few points. A plain whole-screen cross-fade is correct but reads as lifeless; the reading-order build is what makes navigation feel alive. Elements shared by both tabs hold still, and input works throughout. The selected icon may react once while the pill travels, such as its shape filling from the bottom with a soft tint as the old one drains. Use one reaction for every tab, and add no time to the switch.
- **Content that changes in place.** A filter, a category, a period, or a view mode that swaps a screen's content replays the reading-order build over the content that changed, at about half a tab's spread, while the control that caused it and the headings above hold still. A swap with no motion reads as a broken transition, and a whole-screen fade reads as a new screen.
- **Header actions that change per screen.** Keep the capsule that holds them, and morph the icons inside it: the old set blurs out while the new set blurs in, as "Bridge crossfades" describes.
- **Push into detail.** The new screen enters from the trailing edge, and the old one moves back about a third of the width and dims slightly. The back gesture tracks the finger and can be abandoned midway.
- **Sheets.** The sheet covers most of its travel in the first 200 ms, then settles softly with no bounce, about 450 ms in all. The screen behind dims in step with the sheet's travel and may shrink slightly, so the depth shows which layer is active.
- **A main action that opens a menu.** The menu grows from the button, and the button's glyph turns into a close glyph, such as a plus rotating 45 degrees into an ×, so the same control closes it.
- **A color moment.** The one-hue screen that [house-style.md](house-style.md) describes rises as a circle from the button that opened it, and that button already has the screen's color, so the button seems to become the screen. The circle covers the screen in about 300 ms with a strong ease-out. Then the answers pop in one by one, each about 240 ms and 80 ms apart, with a slight overshoot. Progress and Skip hold still and change only their color. When the question is answered, the circle draws back into the same spot. With reduced motion, the screen fades. If the flow has no button before the question, adding one costs a tap, so tell the user.
- **Steps in a flow.** The progress bar fills, each step's content changes as a tab's does, and buttons that stay hold still while only their labels change, such as Not now becoming Previous.
- **Land ready.** When a transition ends where the next act is typing, focus the field so the keyboard rises with the transition, not after it.
- **Launch.** The launch screen dissolves into the first screen, already drawn behind it, over about 300 ms. Never cut from a splash to an empty frame.
- **Content that arrives later.** A skeleton in the final layout holds the space, and the content replaces it in place without moving anything around it. This follows the 300 ms rule under "Reject these patterns".

## Scroll-driven motion

Tie a scroll effect to the scroll position itself, so it scrubs with the finger and reverses when the user scrolls back. Never start a timed animation when a threshold is crossed.

- **Use it for continuity:** a large title that condenses into the navigation bar, a hero band that compresses as content scrolls over it, a header that gains its material or shadow only once content passes under it, or a progress indicator on a long page.
- **Never hide content until it scrolls into view** on a product screen. People scroll to read, and waiting for text to fade in slows them. Reveal-on-scroll belongs to marketing pages, and even there it plays once and quickly.
- **Parallax stays small,** a fraction of the scroll distance, and only on decorative layers, never on text.
- In code, prefer the platform's scroll-linked animation, such as CSS scroll timelines on the web, over scroll event listeners. Reduced motion removes scroll-driven movement and keeps any state change, such as the header's shadow.

## Performance

Animate only transform and opacity where possible, because they run on the compositor and stay smooth on slow devices. Use blur on small elements and for short moments only; it is expensive on large surfaces. Never animate layout properties, such as width, height, or margins, on a frequent transition. Check every animation on the slowest supported device, or with CPU throttling.

## Learn from a reference recording

When the user shares a screen recording as a motion reference, study it frame by frame before designing any motion. Extract frames at 15 to 30 frames per second around each transition, for example with ffmpeg into contact sheets. For each transition, write down what persists, what enters and from where, what leaves and to where, the order of the moves, and the approximate duration counted in frames. Count frames from the tap to the first visible change, and to the last element settling, rather than judging speed by eye. A phone's screen recording usually carries no interface sound and never carries haptics, so take those from the platform's conventions, not the recording. Translate those moves into the product's own navigation; do not copy a reference's signature animation.

## Gestures

- Require about 10 px of movement before committing to a direction, then track one to one.
- Dismiss on a quick flick, measured by speed, not only past a distance threshold.
- Animate to where the gesture is heading, carrying its speed into the settle.
- Past a boundary, add increasing resistance instead of a hard stop.
- Ignore a second finger once a drag has started.
- Give every gesture a visible control that does the same thing.

## Depth, haptics, and sound

- **Dim to focus, separate to keep flow.** A modal task gets a dimming scrim and pushes the background back. A non-blocking panel gets an offset or translucency without a scrim.
- **Never stack one light translucent surface on another.** Legibility collapses.
- **Haptics and sound** fire on the causal event, on the same frame as the visual change, and only for meaningful moments: a commit, a snap into place, success, and error. Feedback on every tap trains users to ignore all of it.
- **Match the haptic to the moment.** A selection tick for a pick that changes something: a day, a filter, a segment, a stepper step, or paging a period. A light tap for a one-tap commit, such as ticking an item, and for a menu opening from the control under the finger. A firmer success for finishing a task: the last item of a list, a task marked done, a plan saved. Nothing when the pick leaves the value as it was.

## Reduced motion and transparency

Reduced motion means gentler, not none. Keep opacity and color changes that aid understanding. Replace slides, springs, and parallax with short crossfades, and drop overshoot. Skip motion that is only decoration, such as the one celebration burst [fun.md](fun.md) allows, and keep the still confirmation. When the user asks for reduced transparency, make translucent surfaces solid.

## Direction test

Check the direction with annotations hidden:

- Is the focus of the screen clear before anything moves?
- Does the response make the result easier to understand?
- Can the user complete the task without the expressive gesture?
- Does the motion keep the user's place and focus?
- Does the design still work with reduced motion?
- Does the personality stay useful after repeated use?

## Reject these patterns

- hidden gestures for essential actions
- motion that delays navigation, data entry, saving, or recovery, including a wait staged to look like work
- tab switches or core navigation that slide whole screens, delay content, or block input; animated keyboard actions
- persistent elements, such as the tab bar or a header, that fade out and back in on every navigation
- decoration that moves without responding to the user, including endless loops on persistent elements
- charts that redraw from zero, and numbers that count up, on every visit
- spinners or skeleton shimmer for loads under 300 ms, which flash like a glitch
- entrances from nothing, ease-in curves, and interface animation over 300 ms without a reason
- celebration for trivial actions, and any celebration that loops or replays
- a mascot used only as decoration
- playful wording that makes a label less clear
- a staged animation the editable prototype cannot perform
- transitions that lose scroll position, selection, or focus
- copied interactions that do not fit the product

## Review the motion

Watch each important interaction at normal speed, then at a quarter to half speed or frame by frame. Check that the curve starts and stops cleanly, the origin is right, and properties that move together stay in sync. Look again with fresh eyes in a later session. Test with reduced motion, after an interruption, and during recovery. Record what was tested. Do not score an intended interaction as a working one.

Fix in this order, and prefer the earliest fix that works:

1. Delete the animation.
2. Reduce it: shorter, smaller, fewer properties.
3. Fix the easing.
4. Fix the origin or the entrance.
5. Make it interruptible.
6. Make the timing asymmetric.
7. Polish it with blur, stagger, or springs.
