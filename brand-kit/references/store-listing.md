# Store listing images

The store page is the first impression before install. People see the screenshots as thumbnails, about a quarter of full size, beside other apps from the same search. The set must look premium at that size and stay true to the build.

Lines that quote a user record their verdict and are rules. Lines that say "prefer" or "a good default" are advice from an approved set.

## Read the store's rules first

1. Read the store's own page on preview assets, and record the date you read it in the project's notes. [platforms.md](platforms.md#stores) summarises Google Play's.
2. Sort what it says into hard requirements, which block the upload, and advice, which affects only promotion. Google Play, for example, advises against people interacting with the device in screenshots and against device imagery in the feature graphic. Breaking that advice can limit promotion. It does not affect the listing.
3. Tell the user each trade-off once, in one line, and follow their choice. A user who heard that hands could cost promotion still chose a hand holding the phone. Record the choice in the project's notes.
4. Keep store performance out of the images: no ratings, download counts, awards or "#1" claims. Google's listing guidance says not to add them, and they made admired store pages look busy.

## Study references first

Before designing, open the store pages of the apps the user admires and of the premium leaders in the product's category, one page at a time. Some stores disallow automated access to their search pages, so find each app's page through a web search and open it directly. Copy no art.

For each page, write down what makes it feel premium, not only what it shows. The premium pages in one study shared these qualities:

- one background colour or gradient across the set;
- one headline style, two to five words, set large, often in two lines;
- generous margins and empty space;
- a large frameless or quiet phone with a soft shadow;
- the brand's character staged next to or behind the phone, when it has one;
- hands, but rarely, such as one shot in a set.

The pages that looked less premium had small phones, bulleted feature lists, call-out bubbles, ranking badges or many colours.

## One family, varied composition

- **Share the system.** Every image uses the same canvas, headline style and position, side margins, screen width, mascot scale, light direction and shadow style.
- **Vary the composition.** Change the phone's position (left, centre or right), its angle, and how the mascot meets it. A user called one fixed template, with the phone on the left and the mascot at the bottom right on every image, a "traditional design type" and asked for more creative placement.
- **Mix directions through the system.** A user picked two directions to "mix and match cohesively": hand shots and mascot shots. They held together because both used the same canvas, headline, screen width and light direction.
- **Match photos to the canvas.** Lift a photo's backdrop toward the set's canvas colour, and lay the same top light over it.
- A good default is a turn of about 3 degrees on two images, in opposite directions, with the rest upright. Set the turns to 0 if the user wants calmer frames.

## Captions

- Keep each caption short and plain: 30 characters or fewer.
- Set it in two lines, in the same top position on every image. A good default is the longer line first on every caption, so the set has one shape.
- Read every caption at a quarter of full size, about 270 px wide. App text inside the phone is too small to read there, so the caption carries the message.
- Promise nothing the build lacks. Check each caption against the build being listed.

## Real screens only

- Show the product's real interface: design frames that match the shipped build string for string, or captures of the running app. Check every frame against the build, and leave out what the build lacks, such as a sign-in line in a build without sign-in.
- Hide transient interface, such as a toast, on the copy.
- Sample data names no real competitor, brand or person. For sample links, use a host under the reserved `.example` domain.
- Never let an image model draw or redraw interface. Lay the real screen over the generated image.
- Build from copies of the review frames, and leave the review frames unchanged.

## A hand holding the phone

Prefer a generated photo to stock. Most stock hand-and-phone photos show one maker's phone, which is the wrong platform for the other store and a trademark. They are shot at an angle that needs a perspective warp, and the same photo appears in many other apps' ads.

1. Prompt for a hand holding a brandless, frameless phone straight on, with a flat chroma-green screen and no finger on the screen.
2. Check the output's pixel size before using it. One generator returned at most about 864 × 1536, and a second model returned a smaller image. Enlarging a photo more than about 2 times visibly softens skin, so size the phone in the frame to keep the enlargement low.
3. Measure the green area: its corners, its corner radius and any slight rotation. Put the real screen in a container with the same shape and rotation, one or two photo pixels larger than the green on every side, so the margin falls on the bezel.
4. Scan for green fringe. In a band from 3 px inside to 20 px outside the screen's edge, count the pixels whose green exceeds both red and blue by 25 or more. The count must be zero. Run the same test on an area that does contain green, to show that it can fail. Then look at all four corners at 3 times zoom.
5. For a second hand shot, mirror the photo. Mirroring flips the light, so check that the shadows still match the set, or tell the user about the mismatch.
6. Keep the source photo locked and unedited, and use a copy of its image fill in each frame.
7. Make the generation call from the main session, where the user's approval of the spend is in the conversation. A delegated worker's call can be refused.

## Order of the set

- A good default, when a set mixes hand shots and mascot shots, is to bookend it with hand shots, first and last.
- Put a hand shot on any screen where the mascot must not appear, such as a health screen.
- Stage the mascot as [the mascot in marketing images](../../mascot-design/references/marketing.md) describes: grounded, overlapping the phone, and never beside a photo-real hand.

## Phone scale

A big phone that runs off the bottom edge looks bold but hides the navigation bar. A whole phone shows the tab bar and the main action. Choose one for the whole set, and tell the user the trade-off. The set a user approved showed whole phones.

## Feature graphic

- Put the mascot, the name and a tagline on it, with no device. Google advises against device imagery there. The store shows the icon beside the graphic, so it needs no mark.
- Give it the screenshots' canvas, floor, light direction and shadows, so it belongs to the family.
- Keep the focal point toward the centre, and lay the store's cut-off guide over it before upload.

## Process

1. Build each direction as one sample at true size on an options board, beside the current version, labelled "Now". Make the full set only after the user picks.
2. Build each alternative on its own page. Keep earlier versions as comparison rows until the user picks, and leave the current set unchanged while you test.
3. After each revision, rebuild one preview sheet of the whole set, so the user judges the family and not one image.
4. Upload nothing to the store console until the user says so.

## Checks

Run these on every exported file after every revision:

- Pixel size, aspect ratio and file size meet the store's limits.
- The render is fully opaque, with an alpha minimum of 255. Flatten it to RGB, check that the flattened pixels match the render, and read the PNG header to confirm that no alpha channel remains (colour type 2).
- Every caption reads at about 270 px wide.
- No edge cuts app text or a control, and the mascot covers nothing the caption is about.
- Every shadow falls the same way.
- The preview sheet shows one family.

## Lessons that cost a round

- A first set of plain screen copies on the welcome scene's dark, textured background, under a caption band, was rejected: "we can do a lot better than that. It should give premium, clean/sleek vibes, we can have a human hand holding the phone". The set the user approved used the app's light canvas with a soft top light, one lit floor, soft shadows, whole phones, two-line captions, and a photo-real hand on the first and last images.
- A 3D mascot standing beside the phone looked pasted on, and the same spot on every image looked like a template. What fixed both is in [the mascot in marketing images](../../mascot-design/references/marketing.md).
