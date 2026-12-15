# Platform rules for marks, launch screens and email

These rules change with each OS release. Check the linked pages before a mark or a store image ships, and record the date you checked them in the project's notes.

## iPhone and iPad

- **App icon** ([Apple HIG, App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)):
  - one square 1024 × 1024 px master, with no transparency;
  - the system applies the rounded mask, so do not draw the corners in;
  - since iOS 18 there are dark and tinted versions, and since iOS 26 clear ones. Supply a dark version, and make sure the one-colour silhouette still reads.
- **Sizes people see:** about 60 pt on the home screen, 40 pt in search, 29 pt in Settings, and 20 pt in notifications. A mark that fails at 29 pt fails every day.
- **Launch screen** ([Apple HIG, Launching](https://developer.apple.com/design/human-interface-guidelines/launching)):
  - It is a static storyboard. It cannot animate or run code ([Xcode guide](https://developer.apple.com/documentation/xcode/specifying-your-apps-launch-screen)).
  - Apple asks for no text on it, says it is not a branding opportunity, and allows a logo only when it is a fixed part of the first screen.
  - In practice: the mark, or the character, on the field colour, then a quick fade into the app. Any animation belongs to the app after launch, at most once.

## Android

- **Adaptive icon** ([adaptive icons](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)):
  - foreground and background layers of 108 × 108 dp;
  - the visible area is the inner 72 dp, and the safe zone is a 66 dp circle in the centre, because launchers apply different masks;
  - add a monochrome layer for themed icons.
- **Splash screen, Android 12 and later** ([splash screen](https://developer.android.com/develop/ui/views/launch/splash-screen)):
  - The system always shows it at start: the app icon, centred, on one background colour.
  - Without an icon background, the icon is 288 dp and must fit a 192 dp circle. With an icon background colour, it is 240 dp and must fit a 160 dp circle. An icon background lets a light circle sit behind the mark on a dark field.
  - An animated icon must be an animated vector. Google recommends 1,000 ms or less. A video or 3D animation cannot run there.
  - Google recommends against the optional bottom branding image. A second, app-drawn splash after the system one is a duplicate that Google asks apps to remove ([migration guide](https://developer.android.com/develop/ui/views/launch/splash-screen/migrate)).
- **Notification icon:** white on transparent, read from the alpha only. It needs the flat silhouette.

## Web and social

- Favicon at 32 and 16 px, an `apple-touch-icon` at 180 px, and a 512 px icon for web app manifests.
- Social profile pictures are cropped to a circle. Keep the defining trait inside the inscribed circle.

## Sign-in and verification email

A transactional email is part of the first impression. It is often the first thing the product sends, and the person has to act on it. A plain-text code from an unbranded sender makes the product look illegitimate.

- **Carry the brand.** The email shows the mark, the wordmark, and the product's colours and voice. It reads as premium and warm, and the code or the button is its one clear action.
- **Test it in real inboxes.** Open it in the major mail clients, on a phone and on a desktop, in light and dark mode. Mail clients change colours in dark mode, and some block images, so check that the mark and the code still read.
- **Authenticate the sender.** Send it from the product's own domain, with SPF, DKIM and DMARC set up, so it reaches the inbox under the product's name.

## Stores

- The store listing shows the icon beside the app's name, so the name is learned there. The icon itself needs no text.
- Make the screenshots and the feature graphic as [store-listing.md](store-listing.md) describes. The feature graphic carries the mascot and the wordmark, and needs no mark, because the store shows the icon beside it.
- **Google Play preview assets** ([Add preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)):
  - Phone screenshots: 9:16 or 16:9, each side 320 to 3,840 px, and the long side at most 2.3 times the short side. To be eligible for recommendation, upload at least four at 1080 px or more on the short side, such as 1080 × 1920. JPEG or 24-bit PNG with no alpha, up to 8 MB each.
  - Feature graphic: 1024 × 500, JPEG or 24-bit PNG with no alpha, up to 15 MB. Keep the focal point toward the centre, and avoid a pure white, black or dark grey background. Google shows its cut-off zones only as a picture, so lay that picture over the graphic before upload.
  - Store icon: 512 × 512, 32-bit PNG, up to 1 MB.
  - Taglines take no more than 20% of the image.
  - Highly recommended, not required: no people interacting with the device in screenshots, "for example, fingers tapping on the device", and no device imagery in the feature graphic. Breaking them "will not impact your store listing page", but "may result in changes to how your preview assets appear on Google Play or limit promotional opportunities".
  - Google's store listing best practices say "Don't add images or text that indicate store performance or ranking".
