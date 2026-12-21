# Fun where it adds value

Read this after the plain journey passes the beginner check and the identity is in place.

Polish makes a product feel finished. Fun makes it feel good to use. A design can be calm, clear and polished and still feel like a chore. This reference finds those moments and makes them lighter, without making them slower or less clear. It is written for consumer products. In a professional or safety-critical tool, the answer to a chore is usually fewer steps and a crisp response.

## What fun means here

Fun is the user enjoying a task they would otherwise put up with. It comes from:

- **doing instead of filling in:** touching, choosing or arranging something that looks like the real thing, instead of typing into a blank field;
- **seeing the effect at once:** each choice changes something visible before the user commits;
- **a reply from the product:** a character, object, sound or haptic that answers the user's action;
- **a human voice:** warm, specific wording from someone who knows the user's world;
- **an earned moment:** a short, rare reward when something meaningful is finished.

Fun is not decoration, confetti on every tap, points or pressure. It never replaces a clear label, and it never makes a frequent action slower.

## The chore test

Ask of every screen: "Does this feel like work?" A screen fails if a person would describe it as filling in, admin or homework. Common signs:

- a blank field for a number the user has to think up;
- a long list of identical rows or settings;
- a decision shown as abstract options, with no picture of what each one does;
- an empty state that only says nothing is here;
- a wait with only a spinner;
- an error or warning in a cold, official tone;
- a finish that ends with nothing, after something meaningful was done.

## Where fun earns its place

Look at these moments first. Name the chore, then change the action itself: help the person recognise instead of recall, let them handle the thing directly, preview the result, or show a clear response. The table has moves to choose from. If there is no chore, add nothing.

| Moment | Fun move |
| --- | --- |
| Entering numbers or personal details | Replace the blank field with direct manipulation of something meaningful: a dial, a stepper on a picture, a slider over a visual of the result, or a few named starting points the user can tune. Keep typing available. |
| Choosing between options | Make each option concrete. Show what it looks like or does, offer a friendly default, and show the result before the user confirms. |
| First use and empty states | Invite one easy first action with the product's character or objects. Offer a sample to play with. |
| Waiting | Show what is happening in the product's own world, with real steps and an honest end. See "Waits and reveals" below. |
| Finishing something meaningful | A short, earned moment the first time, quieter after. Confirm in three channels on the same frame: the object moves, such as a check that pops past full size and settles; a haptic fires; and the character reacts, with a hop or its pose in the confirmation. The last item of a list is a finish, not another tick. Never for trivial actions. |
| Repeated chores, such as checking items off | Make the repeated action satisfying and fast: a crisp check, a haptic, a strike-through, a count going down. No extra steps. |
| Mistakes and warnings | Warm, blame-free wording and an obvious way out. A character may help, and never mocks. |
| Personal progress | Show the user's own progress as an object that grows or fills, in plain words, not scores or rankings. |
| Inviting or sharing | Make the message personal: the sender's name, and a preview of what the other person will see. |

## Techniques

- **Objects from the metaphor.** Let the product's metaphor give controls their form, such as a stepper of plates, a jar that fills or a ticket that tears.
- **Direct manipulation.** Drag, turn or tap the thing itself. Track the finger one to one, as [aliveness.md](aliveness.md) requires.
- **Live preview.** Every control changes something visible at once, before the user commits.
- **Character reactions.** Give the mascot a job in the moment, as [design-direction.md](design-direction.md) describes, and use only its approved poses.
- **Voice.** One warm, specific line beats a paragraph. Be playful, but never less precise about what an action does.
- **Buttons that answer.** On a question, the button says the answer in the user's words, such as "I have no allergies" or "Somewhere else", instead of "Skip question" or "None". When a choice changes what the button does, its label changes too.
- **Sound and haptics.** Optional and subtle, tied to an action, and off when the system says so.

## Waits and reveals

When the product picks or makes something for the user, the wait and the result can both be fun, as long as both are honest.

- **During a real wait, show the real candidates.** Let the items it is choosing from roll past in the places they will land. Stop the moment the work is done. Give the user a way to cancel.
- **Never stretch a wait.** No minimum duration, and no step marked done before it is. If the work is instant, show no wait at all.
- **Put the show in the reveal.** Each result moves into its own place, one after another, in well under a second. Its name can be read and its buttons work from the first frame, and it never shows another item's picture beside its name.
- **Swapping one result replays only that one,** with no delay.

## Turn forms into pictures

A screen of label-and-value rows, such as "Who's eating: 2 people ›", reads as a corporate form. When a screen sets something up or asks for a choice, show the real things instead:

- **People** as people. Show household members or teammates as avatars with their initials, or their photos when they have set them, beside their names. Never use an abstract object to stand for a person. **Food, products or places** as the product's stickers or pictures. **Empty slots** as the empty object waiting to be filled, such as an empty plate for each day.
- **A choice between two outcomes** as two equal picture tiles, each with a short label and one line of consequence. The chosen tile gets the accent ring. Do not use two text buttons.
- **The effect of an action, as a picture.**
  - Copying a week: two mini weeks with an arrow between them, and any clash ringed.
  - Saved items: cards that preview their contents.
  - A range choice: tiles whose mini calendars grow from one row to five.
- **An explanation of data** as meters against the person's limits, with a check where a value fits. Every number, limit and consequence stays visible.

Keep these screens calm: one picture style, one accent and no mascot where the rules exclude it, such as next to an AI feature or a health limit.

## Guardrails

- **Frequency decides.** Use the frequency table in [aliveness.md](aliveness.md). Frequent actions stay fast, and their fun is a crisp response, not a show. Bigger moments are for rare events.
- **Survives real use.** Do it several times in a row, interrupt it and reverse it. The fastest direct path stays, and the result is still satisfying with motion off.
- **Clarity first.** Every playful control keeps a plain label and a familiar fallback, such as typing a number.
- **Play is offered, never in the way.** When a useful task gets a playful version, such as a guided mode that animates each step, the plain version stays the default and one tap away. Both hold the same information, and leaving the playful one keeps the person's place. Nobody has to play to finish the task, and turning it down is never mentioned again.
- **No pressure.** No streaks, scores, badges, leaderboards, guilt or loss framing unless the approved requirements include them. Fun serves the user's own goals, never the product's metrics.
- **One burst, at a true milestone.** The finishing moment in the table above is small: a check, a haptic, a reaction. A burst, such as confetti, is bigger, and the default is none. A product may name one milestone, such as finishing the first-run walkthrough, and give it a single short burst. The burst plays once, never loops, and is skipped under reduced motion.
- **Honest.** Playful visuals never distort numbers, results or what an action costs.
- **Accessible.** Works with a screen reader, larger text and reduced motion. A dial also accepts typed input and step buttons.
- **Wears well.** Picture the 50th use. If the moment would annoy by then, make it quieter or rarer.
- **Fits the audience.** Humour and references suit the user's culture and the weight of the task. Health, money and safety moments stay calm and exact.
- **Calm at rest.** Fun lives in moments, not on every row. A playful object repeated across a list is clutter; see [clean.md](clean.md).
- **Scope.** Fun changes how a required task feels. It does not add features. Propose a new feature separately, as added scope.

## Review

In the adversarial review, run this fun audit after the identity checks:

1. For each screen, say whether it passes the chore test.
2. For each failing moment, name the chore and one change to the action that relieves it, or say why none fits.
3. Reject any fun move that breaks a guardrail.
4. Run the 50th-use test on the screens people see most often.
