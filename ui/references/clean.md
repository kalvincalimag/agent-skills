# Calm and clean

Read this before adding identity and fun, and again in every review of a full design.

The product's own design system comes first, then the preferences in section 3 of `../SKILL.md`. Try alignment, space and a short heading before a card. The card, corner and shadow rules below apply once a card is needed.

A clean screen gives the eye one place to start and plenty of quiet space around it. Calm comes from removing things, not from adding them. Identity and fun still belong. They live in one signature element and in moments, not on every row.

## What clean looks like, measured

Two clean reference apps, a travel booking app and an alarm app, were measured against a busy draft of a consumer app at the same phone size:

| Measure | Clean references | Busy draft |
| --- | --- | --- |
| Strong edges (how much the eye has to scan) | 3–5% of pixels | 9–10% |
| Quiet area (10 px blocks with almost no tonal change) | 62–66% | 43–57% |
| Colour families with real area | 1–2 | 3 |
| Pictures per screen | 0–1 | 8–14 |
| Outlines per screen | almost none | 16–25 |
| Text sizes per screen | 4–5 | 6–10 |
| Levels of nested cards | 1 | up to 4 |
| Visible text | 0–1 short lines; mostly labels, numbers and data | about 400 characters, many full sentences |

A clean pass on the draft lowered strong edges to about 7.5% and raised quiet area to about 59%, and the user preferred the result at once. Treat the numbers below as prompts for a closer look, not as pass marks.

The numbers come from consumer phone screens. On another kind of surface, keep the principles and take the numbers from the product's own best screens. A dense professional tool needs tight rows and more text. A high-contrast theme needs visible edges. A safety-critical action needs explicit wording. Each of these is a sound reason to miss a number.

## Principles

1. **Neutral canvas, quiet surfaces.** Without a brand canvas, start near-white with no tint, such as `#FAFAFA`. When a surface has to stand apart, use the lightest means that works in this product: a step in tone, a hairline, a corner radius, or a faint shadow of about 1 to 2 px offset at 3 to 4% black. One is often enough. Its edge must still be visible at arm's length, so strengthen it if surfaces merge.
2. **One hero per screen.** One element or coherent group clearly leads: a number, a route, the time, or a collection or comparison when that is the task. Everything else is quieter. Large type can be a lighter weight. Do not fix weak hierarchy by making every heading bolder.
3. **One accent for action and state.** One accent colour marks the primary action and the current state. The identity colour may appear as one signature surface on a screen, such as the product's own material. It never appears as several competing colour blocks.
4. **Pictures where the content is the subject.** Use pictures in a hero, a picker, a gallery, an empty state or a finishing moment. Leave them off list rows, section labels and buttons, where text and a quiet control are faster to scan.
5. **Few outlines and shadows.** Use a stroke where it does a job, such as on checkboxes, inputs, selected states, dense tables and high-contrast themes. Dashed borders suit drop targets. Shadows belong mainly to floating layers, such as a sheet or a toast; a resting card needs one only when tone and space do not separate it.
6. **One level of cards.** Cards sit directly on the canvas. Inside a card, group with spacing and hairline dividers, not with another card.
7. **Few, soft text styles.** Use four or five sizes per screen and two or three weights. Secondary text uses one grey. See "Soft type" below.
8. **Few shapes.** Use two or three corner radii at most, and one icon style per role, as "Soft icons" below describes.
9. **Quiet space is a feature.** On a consumer phone screen, about 60% quiet is a useful guide.
10. **Show the workflow, don't explain it.** People skim; they do not read sentences. Keep text on a resting screen to what the task needs. As a guide, that is one short line where it prevents a mistake, titles of 1–4 words, labels and buttons of 1–3 words, and metadata as short tokens ("2 servings · 25 min", "12 items"). Let structure, position, pictures, numbers, checkmarks and a step guide carry the meaning. Delete instructions such as "Tap a dish to…" when the control already shows it. If a screen needs a paragraph to explain its controls, look at the controls first. The one short line may say where an automatic result came from, as "Make the plain journey work first" in [design-direction.md](design-direction.md) requires. Money, health and safety keep every price, date, limit and consequence in explicit wording, however long that needs to be.
11. **Warning signs are for stopping someone.** A marker on content that informs, even about a clash with something the person told the product, such as a restriction or a limit they set, is not a warning. Show it calmly and unmistakably: the thing itself (its picture, its first letter or its name) with a clear "not this" treatment, such as a ring and slash in the accent colour, and its name where there is room. A marker that only describes, such as "made with Y", is a quiet indicator in the secondary grey. Keep the warning glyph for what really stops or fails: a destructive action, an error, a blocked step. A warning on every row teaches people to ignore the one that matters.

## Align and balance

1. **One left edge.** Inside a card or sheet, every row, label and action starts at the same inset. Do not mix a stray pill or side-by-side text links into a list.
2. **Actions in a list.** A sheet's secondary actions form one grouped list. A destructive action gets its own group, in the accent or warning colour.
3. **Headers above groups.** A group's header sits above it, outside the card. Build it the same way on every sibling screen.
4. **One side margin.** Cards, hero tiles, lists and buttons on a screen share one side margin. A nested container must not add its own extra inset.
5. **Symmetric alternatives.** Options shown side by side get equal tile sizes, equal picture areas and the same number of text lines. Nothing, not even a mascot, overlaps one of them.
6. **No dead space, no floating cards.** Move the next element up to close a gap that separates related content. Space left below finished content is fine; never fill it with an optional action. Do not park a card at the bottom of the screen far from the content it belongs to.
7. **Lists scroll under floating bars.** A long list continues under a floating tab bar and fades. Do not cut it mid-row inside a fixed box.
8. **Text is never clipped.** After any type or size change, check descenders (g, y, p) and long words. A text box never clips its own text.
9. **Empty states keep the grid.** An empty state is aligned like every other screen. It uses one axis and one order: picture, headline, one line, one action. It keeps the side margins of the filled state, so the screen does not shift when content arrives.

## Soft type

Soft type is slightly smaller and lighter than a platform's defaults, so the screen reads as calm rather than loud. Bold is a tool for hierarchy, not a default.

1. **Regular is the base.** Body text, descriptions, and secondary lines are regular weight. Row and card titles are medium or semibold. Bold, or heavier, is kept for the page title and for one emphasized word in a line, such as a greeting in regular weight with only the person's name in bold.
2. **Sized for the reader.** Start from the platform's default sizes. Where they feel heavy on a consumer screen, one step smaller is an option. Keep them, or go larger, for older readers, outdoor use or reading at a distance. Never go below the platform's legible minimum, and keep dynamic type working.
3. **Grey, not thin.** Make secondary text quieter with one grey, not with a lighter weight. Thin weights blur at small sizes.
4. **Labels above titles.** A small date or section label above a title is uppercase or small caps with a little tracking, in the secondary grey.
5. **Review the whole app.** Change type in the shared text styles, then check every screen. A heavier style left on one screen reads as a mistake once the rest are soft.
6. **One line leads in each group.** Hierarchy comes from the type scale, not from grouping alone. A screen can be well organized and still hard to read when every line has the same size and weight. Within each card or group, one line leads, and the supporting lines step down the existing scale. Never add a size to fix hierarchy. To test, blur the screen. What matters should still stand out.

## Soft icons

Use the product's own icon set when it has one. Otherwise start from icons that feel friendly: rounded, open, and consistent.

1. **One style per role.** Control glyphs, in the tab bar, header, and buttons, are rounded line icons. Row and category icons, at the start of a list row, may be soft duotone shapes: the accent at full strength over a light tint of the same hue, with no outline. Never mix the two styles within one role.
2. **One stroke.** Line icons share one stroke weight, about 1.5 to 1.75 px at 24 px, with round caps and joins and rounded corners. No sharp spikes or heavy fills on controls.
3. **One size per role,** inside a fixed square box, so icons of different shapes have the same visual weight and their labels line up.
4. **Tinted, not black.** Control glyphs take the accent or the text grey. Pure black at full weight is reserved for the one glyph that must dominate, such as a floating add button.
5. **Header actions grouped.** Two or three header actions read as one group, such as in one shared capsule, instead of each sitting in its own circle.

## Icon-only buttons

An icon can replace a text button and save space, but only where the icon explains itself.

1. **Where icons replace text.** A secondary action that repeats across screens, such as edit, share or delete, becomes an icon. Place it where the action applies, and group it with related actions, as "Header actions grouped" above describes. The primary action keeps its label.
2. **The no-label test.** Show the icon without its label to someone new to the product. If they cannot say what it does, it keeps a label.
3. **No mystery buttons.** An icon-only button on a main screen must be self-evident from its glyph and its position. If people could ask "what does that do?", give it a label, a more specific glyph, or a place where its purpose is obvious.
4. **Still named, still safe.** Every icon-only button keeps an accessible name for screen readers. A destructive icon still asks for confirmation or offers undo, so it cannot fire by accident.

## Leading icons in settings and profile rows

Leading icons can help people scan a settings, profile, or plan list by shape before reading. When a list uses them:

- Every row in the group gets one, or none does. A group that mixes rows with and without icons breaks its left edge.
- The icons sit in a fixed-width column, centered vertically on the row's title, or on the title and subtitle together when there is a subtitle. All titles start at the same inset after the column.
- Trailing controls, such as switches, values, and chevrons, share one right edge. Chevrons are small and light grey.
- The icons follow "Soft icons" above, and each one names its row's subject, not a generic symbol.
- A small row icon is not a picture. Pictures and stickers still stay off list rows.

## A paywall for one product

When there is one thing to buy, the paywall is one calm screen with these parts, in order:

1. a clear headline;
2. what the person gets, as a short list;
3. one button, with the price under it;
4. small links for restore, terms and privacy.

- Show no plan picker when there is only one thing to buy.
- Show the price string the store returns, never a typed price, so the amount and the currency are right in every country.
- Invent no social proof. A real number may be used.

## Step-by-step task views

A view that walks a person through a task, such as a guided setup or a set of instructions they follow with their hands busy, shows less, not more.

- One step is on screen at a time.
- Progress stays visible, such as "Step 3 of 8".
- The text is large enough to read at arm's length.
- The end gets one celebration, as "Finishing something meaningful" in [fun.md](fun.md) describes. The steps get no scores, streaks or badges.
- The steps change as "Steps in a flow" in [aliveness.md](aliveness.md) describes.
- A playful version of the task is optional, as "Play is offered, never in the way" in [fun.md](fun.md) describes.

## One pop-up style

A product opens its short choices and answers one way. The default is the bottom sheet in [native-feel.md](native-feel.md). When the user prefers a card over a dimmed screen, use that card for every short choice, and keep full-height sheets for longer work, such as an editor or a search.

- Build it once as a shared component, so every pop-up has the same dim, corners, padding and motion. Two looks for the same kind of pop-up fail.
- The dim covers the whole screen, including the tab bar. A tap on it closes the card and changes nothing, unless the card says it saves as it closes and offers Undo.
- A card opened from a control hangs from that control and grows from the side the control sits on. A card about a whole item, such as a row, sits in the middle.
- Inside, the order is what the item is, then the one value people change most, then the actions as equal tiles with an icon and a word, then quiet details. A destructive action is small and apart, with Undo.
- A row that opens such a card is tappable as a whole and says so, such as with a chevron. It carries no second button for one of the card's actions.

## A reason for every generated line

When the product works out a list for the person, each line can say why it is there. The page-level line, such as "Made from your plan", says where the list came from; this answers "why this one?".

- Put a small info control at the end of the row, with its own 44 px target and a name such as "Why garlic is on the list". The row's own tap keeps its main job.
- It opens the product's one pop-up with the sources by name and full date, soonest first.
- Include what the person did by hand: "Added by you", or the planned amount beside their own.
- Never show an empty reason. If nothing needs the item any more, say that.

## Words in the layout

1. **Menu items are a verb and an object.** Give each a 2–5-word line underneath that tells it apart from its siblings, such as "Plan a meal · Pick a dish for a day" beside "New recipe · Write your own". Two options that a beginner could mistake for each other fail.
2. **Context once.** Put shared context in the title, such as the day being edited, and keep each option short. Do not repeat the context in every option.
3. **No empty placeholder rows.** When a global add action exists, a screen shows only what is there. It does not show a row per empty slot with its own "Add".
4. **Small beside large.** A badge or quick link, such as "Today", is smaller than the text it sits beside. Put it in a quiet neutral pill, and darken the accent if the pill lowers the contrast.
5. **Disclaimers are brief and close.** Put a legal, medical or money disclaimer next to what it qualifies, as short as its duty allows, often one line. Never shorten away a required or safety-relevant statement.
6. **Consent is a line, not a tick box.** When one line of text does the same job, an age floor or an acceptance of terms is one quiet line beside the links to the terms, on every sign-in route, such as "By continuing, you confirm you meet the age limit and accept the Terms". A tick box that must be ticked before the buttons work is friction. This is a design rule, not legal advice. The product's legal documents must say what the screen says, and where the requirements call for an explicit tick, keep it.
7. **"None" goes last.** In a list of choices, an answer that means "none of these" sits at the bottom, after the real options. It is the way out, not the lead.
8. **Whole words, short verbs, the person's intent.** Spell a name out when there is room, such as a full weekday in a heading, and abbreviate only where space forces it, as in a week strip. Use the shortest verb that is still clear, such as "Add" in place of "Create new". Name an action by what the person wants to do, not by the object it opens, such as "Invite someone" in place of "Members".

## Small parts, finished

These are worked examples of a finished part, for a product that uses the part and has no treatment of its own.

- **Light confirmations.** A toast after an action is a white surface with a soft shadow, a small success mark and the accent action, such as Undo. A dark slab adds a new colour block to the screen.
- **A floating tab bar.** A rounded capsule above the content with a hairline highlight on its edge. The selected tab sits on a soft neutral pill behind its icon and label, with the icon in the accent. The pill glides between tabs, as "Fluid navigation" in [aliveness.md](aliveness.md) describes.
- **A custom main action at system quality.** A custom floating button, such as a centred add button, is a raised white circle with layered soft shadows and a crisp glyph in the accent colour. Never a flat disc inside a ring.
- **Provider marks.** "Continue with" sign-in buttons show each provider's official mark. Platform rules require it, and people look for the mark.
- **A mark for AI.** An entry point to an AI feature carries a recognisable AI mark, such as a sparkle, and looks like a button, not bare text. A mascot never fronts it. The screen it opens follows the AI rule under "Make the plain journey work first" in [design-direction.md](design-direction.md).

## Keep identity while cleaning

Clean does not mean generic. Keep one signature identity element on each screen, such as the product's material as the hero surface, a mascot at a meaningful moment, or a crafted object. Remove the rest of the decoration. If removing everything decorative leaves a screen that could belong to any app, the signature element is missing. Restore one; do not restore all.

## Premium is calm, not decorated

After rejecting a first set of store images, a user asked for "premium, clean/sleek vibes". The set they approved read as premium through these qualities, which apply to screens and marketing images alike:

- **Calm light.** One light direction, and soft shadows that all fall the same way.
- **Quiet type.** One headline style in the interface typeface, short lines, and no badges or claims.
- **Nothing cramped.** Generous margins, and room around every object inside its frame.
- **One canvas.** The same canvas on every screen or image in a set.
- **Photographic realism where photos appear.** A photo is sharp at full size and lit like the rest of the image, and no drawn or rendered character stands beside it.

Premium came from removing and aligning, not from adding effects.

## Things to avoid

These are common causes of noise. A product's own system may use one on purpose.

- A tinted canvas, warm or cool, under white cards.
- More than one saturated block on a screen, or a dark slab on every screen. A rare one-hue screen is the exception; see "Color with a job" in [house-style.md](house-style.md).
- Tags, pills or chips in a third colour that exists only to decorate.
- Outlined chips, outlined amount pills, and dashed "add" boxes.
- A picture or sticker on every row, unless the rows are the product's own items, such as a list of recipes; 3D pictures and line icons side by side in the same row.
- Several bold headlines competing on one screen.
- Sentences that explain what the layout already shows, helper paragraphs under titles, and labels longer than the thing they label.
- A card inside a card inside a card.
- **Camouflaged actions.** A light grey button on a light grey canvas disappears. Every action needs contrast against its own background: the primary action is the clearest one on the view, and the text of every action, secondary ones included, meets the text contrast standard, generally 4.5:1. This one is never a style choice.
- **Cropped content.** A circular mask, a ring or a card edge that cuts through a dish, an illustration or a sticker's outline. Keep the whole object inside its frame with padding, or crop on purpose as a full-bleed image, never halfway.
- Cleaning by deleting meaning: a removed picture or colour that carried state must be replaced by a label or a quiet indicator.
- **Mixed pop-ups.** A menu that floats mid-screen in a product whose others open as bottom sheets, or the reverse; see "One pop-up style" above.
- **Black toasts and slabs** that add a colour block for a passing message.
- **Misaligned rows**, such as a value in a grey pill whose text starts further in than the rows around it.
- **Lopsided pairs**, such as two option tiles of different sizes, or a character overlapping one of them.
- **Repeated weekday letters** on every row of a multi-week calendar, and rings, pictures or connector lines inside calendar cells.
- **Look-alike labels**, such as "Meal" and "Your own recipe" in one menu.
- **A disclaimer box** that is bigger than the content it qualifies.
- **Mystery buttons**, such as an icon-only control on a main screen that a newcomer cannot name.
- **Warning signs on information**, such as a warning glyph on a row that says what an item contains or that it clashes with a rule the person set.
- **An empty state on its own grid**, centred or inset differently from the filled screen.

## Clean and fun together

Resting screens stay calm. Fun lives in moments: choosing, finishing, first use, empty states, waits and mistakes, as [fun.md](fun.md) describes. One crafted surprise per screen is enough. A playful object that repeats on every row is clutter, not fun.

## Measure it

Measure at the target size with a screenshot, before and after:

1. Strong edges: the share of pixels where an edge filter exceeds a fixed threshold. About 7% or less is typical of a calm consumer screen.
2. Quiet area: the share of 10 px blocks whose luminance standard deviation is below 2. About 60% or more is typical.
3. Count pictures, outlines (excluding checkboxes, inputs and selected states), text sizes, colour families, nesting depth and visible characters from the design file. Typical values: pictures 4 or fewer except in pickers and galleries, outlines 3 or fewer, text sizes 5 or fewer, nesting 1, about 150 visible characters or fewer on a resting screen (lists need more for their items).

A number outside these ranges says where to look. Change the screen only when the look finds something that costs the person effort or clarity.

## Clean an existing design

1. Copy two or three of the busiest everyday screens and work on the copies, next to the originals.
2. Apply the principles in order: canvas, outlines and shadows, nesting, colour blocks, pictures, type.
3. Keep the signature identity element and the fun moments.
4. Re-measure, show before and after side by side, and roll out to the rest only after the user approves.
5. Then check every screen for camouflaged actions and cropped content, which a clean pass often creates.
