# House style

This is the backup style, for a product with no design system or for a gap its system leaves. It ranks last in section 2 of `../SKILL.md`: requirements, user needs, accessibility, the platform, the user's direction, the product's design system and nearby patterns all come first.

The preferences in section 3 of `../SKILL.md` lead. This file says how to carry them out. Every number is a starting point, not a requirement.

## Principles

1. **Neutral canvas, approved brand color.** Color comes from the brand, then from the product's own content and imagery. Never build a multicolor interface palette. When imagery helps, draw a small set of illustrations of the product's own subject matter in one style and let them carry the color.
2. **One thing leads.** Each screen has one focus that is clearly first, set by the intent in section 2 of `../SKILL.md`. It can be content to read, a decision, a collection or a comparison. Prefer weight, spacing, alignment and tonal contrast over many sizes or colors. Within each group one line leads, as "Soft type" in [clean.md](clean.md) describes.
3. **Space before boxes.** Separate with alignment, then negative space, then a short, useful heading. Add a container, a border or a shadow only when those are not enough, or when the content opens, moves or is selected as one unit.
4. **Round with a reason.** Rounding says that something is a separate object or a control. Page sections, tables, full-width media and dense rows usually stay square. Keep to two or three radii.
5. **Actions beside what they change.** Put a frequent action with its content. Save strong emphasis for the decision that deserves it.
6. **Show, do not tell.** Demonstrate value with live interactions, realistic product content or object behavior. Replace walls of claims and feature bullets with evidence. Keep the labels people need, and remove narration that repeats the layout.
7. **Adapt the layout.** On phones, use one column. On wide screens, a text column of about 640 to 720 px and grids up to about 1100 px suit reading and browsing. A dense tool uses the width it needs. Adapt proportions for each size rather than shrinking the largest one.
8. **Understated identity.** Keep names and logos small. The product work carries the personality.
9. **Character as a system.** If a mascot appears, use the same character everywhere, with one prop per idea and a useful role. Stage it inside the product's own objects and scenes, not peeking over a card edge, which is a common reference pose. Once it is staged in an element, it stays there in every state of the screen. A screen shows it once, never in a circle or a container made only to hold it, and never in front of an AI feature. "Staging and motion" in the `mascot-design` skill's `references/appeal.md` has these rules in full. The `mascot-design` skill designs the character, and [design-direction.md](design-direction.md) decides its jobs. Keep existing character art in its original styling, and balance it by eye rather than by its image frame.
10. **Clear copy first.** Write short, specific copy. Add wit only when it suits the product, and never where it makes an action less precise.

## Starting tokens

Use these only for a product with no tokens of its own. When the product has a design system, use its tokens and add only what is missing. When the user asks for a different canvas, gives a reference to take it from, or the project's notes record one, use that instead. When the user asks for a platform's native feel, use that platform's system greys from [native-feel.md](native-feel.md). Save every token as a named variable. Values are light / dark.

- `canvas/base` `#FAFAFA` / `#161616`: page and screen background.
- `canvas/raised` `#FFFFFF` / `#222222`: cards, sheets, and pills.
- `canvas/well` `#F4F4F4` / `#1C1C1C`: recessed areas inside a raised card, such as chips and empty-state panels.
- `canvas/sunken` `#E2E2E2` / `#2A2A2A`: recessed areas on the base, such as inactive tabs and segmented-control tracks.
- `canvas/shape` `#D8D8D8` / `#2E2E2E`: large decorative shapes on the canvas.
- `canvas/faint` `#BFBFBF` / `#4A4A4A`: faint decoration, and the dashed outline of a drop target.
- `canvas/edge` `#E0E0E0` / `#333333`: hairline dividers between rows. Cards and chips get no outline.
- `text/strong` `#111111` / `#F2F2F2` for headings, `text/body` `#6B6B6B` / `#A3A3A3` for body copy, and a quieter gray for metadata. Every text color meets 4.5:1 on the surface it sits on. `text/body` in light mode does not on `canvas/sunken` or `canvas/shape`, so use `text/strong` there.
- Shadows: where a surface needs one, edge (y 1, blur 3, black 4%) for a resting card that tone and space do not separate, soft (y 4, blur 16, black 6%) for floating bars and toasts, and lifted (y 12, blur 32, black 12%) for sheets and menus.

The light `canvas/base` and `canvas/raised` values, and the edge shadow, were sampled from a reference the user chose for its soft neutral foundation. The other values, and every dark value, are derived, not sampled: no dark reference was given. Replace them with sampled values when the user supplies one.

### Sample a reference's neutrals

When the user asks for a reference's canvas or neutral colors, take the exact values from the image instead of estimating by eye.

1. Prefer a PNG or a lossless screenshot. A JPEG shifts flat colors by a level or two, so take the most common value in a flat region, not a single pixel.
2. Sample flat areas only: the canvas between cards, the inside of a card, a selected-tab fill. Text colors cannot be read from anti-aliased glyphs in a compressed image; report them as estimates, or ask for the source.
3. Sample across a card's edge as well, to learn how the reference separates surfaces: a border, a shadow, or tone alone.
4. If the reference shows only one theme, derive the other from the same relationships and label it derived. Never present a derived value as sampled.

### Measure a reference's type

When the user says the text feels bigger or smaller than a reference, measure instead of guessing. Put the reference screenshot and the product's matching screen side by side at the same scale, using each device's logical width rather than its pixels. Measure the page title, a row title, and secondary text in both, convert to points, and set the type tokens from the measurements. Change the shared type scale and the tests that pin it together.

- **Accent:** the approved brand color. With no brand yet, propose one restrained accent that comes from the product's own world, and mark it as a hypothesis. A warm accent is one good option, not the default for every product.
- **Type:** the brand's typeface, or a neutral sans such as Inter, or the platform's own. Keep weights and sizes soft as "Soft type" in [clean.md](clean.md) describes. Keep body lines to about 65 characters.
- **Shapes:** when a card is needed, start at about 20 px corners on a consumer phone screen and much tighter in a dense tool. Use continuous corners where the platform supports them. A pill is one option for a control that stands alone, not the default shape for every button and chip.
- **Icons:** rounded line glyphs for controls and soft duotone shapes for row icons, as "Soft icons" in [clean.md](clean.md) describes.
- **Buttons:** make the primary action the clearest one on the view, with the treatment that suits the product: an accent fill, near-black, a tonal fill, or strong text. A view with several equal actions, or a dense tool, may need no filled button. Secondary actions are quieter but still look like actions. All button text, secondary included, meets 4.5:1, and no button disappears into its background.
- **Lists:** label left, muted metadata right, and hairline dividers between rows, in inset groups with headers above them, as [native-feel.md](native-feel.md) describes.

## Identity

A calm, neutral screen can be polished and still look like any other product. Pick from these what suits the product and its brand. They are not a checklist.

- **Edges without a dark canvas.** On the near-white base, a card that is needed stays distinct through tone, a corner, a hairline or a faint shadow. If the screen still reads as one white sheet, try hierarchy, spacing or an identity element below before a darker grey canvas.
- **Own palette, borrowed qualities.** Neutrals may match a reference's exactly; they carry no identity. The accent and the contrast tile may not. If they match a reference's, the product reads as a replica. Change at least the contrast tile to a color from the product's own world, such as a leaf, a material, or a place, and borrow a second illustration color from the subject.
- **Contrast tiles.** Dark tiles in the product's own deep color, with near-black only as a last resort. Each has a short title, a one-line state, and one large object from the product's world. When the direction has a material, give the tile a faint cue from it, such as leaf veins, wood grain, or paper fibre, so it reads as a surface rather than a slab. Use one as the screen's single hero, or as one surface holding a list of choices, such as an add menu. Text carries the meaning and the object carries identity. Avoid grids of identical dark tiles, and do not copy a reference's tile signature, such as its tilt-and-crop of flat art. Keep settings and profile pages as rows, with at most one block that has a product-specific picture.
- **One imagery style, inside tiles too.** A second, flat interface style doubles the system and tends to look like whichever reference it came from.
- **Accent as mass.** Use the accent on few elements per screen, but give those elements mass, such as the primary button, the current-day or current-item marker, selected chips and segments, an active toggle, or a progress ring. Keep destructive actions out of the accent's job: a red text row with an icon and Undo, not a second full-width button.
- **Hero numeral.** When a number drives the next action, such as a time, a count left, or a stepper value, give the card one large, heavy number with a small sentence-case label. Never more than one per card. Put a plain-language verdict as the headline above any numbers.
- **Labels from the product's world.** A small label above a card's heading names the card, such as "Tonight" or "This week". When the direction has a concept, style the label from it. Otherwise use quiet type. Never use a generic solid-accent pill. It is a label, never a score or status badge.
- **Bento rhythm.** Vary the shapes down a screen, mixing full-width cards, 2-up tiles, and small pills, so no screen is a stack of identical white cards.
- **Objects bleed.** Let a large content object, such as a dish, a product, or a scene, bleed off a card's corner instead of sitting in a small centered thumbnail. Never let it cover text or controls.

Identity check, for a new consumer or lifestyle product: with annotations hidden, every main screen shows at least one element that could only belong to this product, such as a contrast tile, an accent mass beyond a link, or an illustrated object large enough to read at arm's length. In a professional tool, the element can be its type, its density or a precise detail in how it shows its own data. In an established product, it is the detail that product already has. Fix a screen that fails before review.

## Color with a job

A neutral product can still feel colorful. It stays premium because the color is rare, or belongs to the content, and the interface around it stays grey.

### Color moments

A color moment is one full screen in one hue. Use it for a rare, light question or milestone, such as an introduction's question. Never use it for an everyday screen, or for money, health, safety, or errors.

- **One hue, three steps.** A bright ground, a paler tint for the answers, and a near-black shade of the same hue for the text and the picked answer. No white, black, grey, or second accent on that screen. Text meets 4.5:1 on both the ground and the tint.
- **The product's own hue.** Take it from the product's world, such as a fruit or a material, never from the reference.
- **The same question is grey elsewhere.** When the question also lives in settings, it uses the neutral style there. The moment is special, not the question.
- **Content is the decoration.** Put the product's own objects on the answers. Icons stay plain.
- **Both modes.** Design the dark version too: usually the same hue, slightly dimmed. Check it against whatever is behind its opening button.

[aliveness.md](aliveness.md) says how the color arrives, under "A color moment".

### Each item keeps its color

When a product has many items and some share a picture, give each item a soft color behind its picture, and keep it wherever the item appears: lists, pickers, the plan, and its own page.

- Use about six soft tints named after things in the product's world. Save light and dark values as variables.
- Pick the tint from the item's permanent ID with a fixed rule, not at random, by position, or by a hash that can change between versions. An edited copy keeps the color of the item it came from.
- Keep the color behind the picture: a rounded tile in a row, or the picture's panel on the item's own page. Rows, cards, text, and controls stay neutral.
- The color helps recognition and never carries meaning alone. The name is always there.
- Put one component in charge of the picture and its tile, then replace every place that draws the picture another way.
- Once tiles appear, check the alignment of every grid and row. A picture with a transparent background can hide an off-center layout that a tile shows.

## Expressive options

Use these when the brief, the brand or the user calls for personality. Without that call, a clear and carefully finished screen is the better answer. Any of them must survive this test: the task is no slower and no less clear.

- **A structural concept.** Choose one concrete metaphor, such as an alarm clock or paper and physical objects, and let it shape layout, components, objects and motion. A concept that appears only in the name or the headline does not count.
- **One crafted surprise.** At most one per screen or section: an expressive interaction, a crafted object, a mascot scene or a delightful response.
- **A signature interaction.** Reimagine one familiar control, when it stays understandable without instructions.
- **Tactile material.** Restrained grain, cut-paper layers, torn edges, tape or realistic objects, only where they serve the concept. The canvas is flat otherwise.
- **Handwriting.** Small handwritten notes or arrows as invitations, never the only label for an essential action.
- **On-theme progress.** On a long marketing page, an indicator from the concept beside the scrollbar. It shows real progress and has a reduced-motion version. In app screens, keep the platform's own.
- **A custom cursor.** On pointer devices only, where it does not reduce precision or accessibility.
- **Looping animation.** On marketing pages or rare moments only, and it stops after a few cycles. In product screens, play it once, in response to a cause. [aliveness.md](aliveness.md) sets the rules every motion must pass.
- **Live social proof.** Only when the data is real, current and useful.

## Reject these patterns

- gradient-heavy SaaS-template heroes
- multiple competing accent colors
- a card, border or shadow around every group, and every surface rounded the same way
- hero-sized names or logos that push the product's purpose down the screen
- walls of feature bullets where a visual demonstration would work
- generic stock illustrations or icons
- a style carried over from another product

## Approval check

With annotations hidden, the first thing the eye lands on is what the person came for. The neutral canvas dominates and the accent sits on few elements. When the direction uses a concept, a reviewer can identify it from the structure and behavior, not only from the headline. The product stays fully usable when custom motion, texture, handwriting and character animation are removed or reduced.
