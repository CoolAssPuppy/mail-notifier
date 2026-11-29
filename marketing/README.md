# Mail Notifier 4.0.0 marketing handoff

[App Store copy](app-store.md) covers all 24 saved locales for the macOS listing, app information, and optional Tip Jar. This handoff does not change App Store Connect or the release. The recorded draft state was `PREPARE_FOR_SUBMISSION`, with no attached build.

Finished media is not stored in git. The App Store and marketing files named below are in Google Drive under `Reel Renders/Mail Notifier/App Store/`, in the same folders (`submission-candidates/`, `genuine-captures/`, `review-only/`, `external-marketing/`). reel writes new renders to `Reel Renders/Mail Notifier/`.

## Owner-approved first review candidates

These are the exact files the owner approved to try first. Apple acceptance and media ingestion were not verified. The five captioned PNGs are 2560 × 1600; keep this order:

1. Native notifications (`submission-candidates/01-native-notifications.png`): illustrated banners, not a native capture.
2. Gmail and Outlook (`submission-candidates/02-gmail-and-outlook.png`): provider marks, with no running app UI.
3. Unlimited accounts (`submission-candidates/03-unlimited-accounts.png`): illustrated sample notifications.
4. Close your mail client (`submission-candidates/04-close-your-mail-client.png`): illustrated envelope and unread count.
5. Direct mail checks (`submission-candidates/05-direct-mail-checks.png`): enlarged illustration of the menu-bar popover, not an unedited capture.

Stylized badge cut (`submission-candidates/mac-app-preview-stylized.mp4`): 25.6 seconds, 1920 × 1080, H.264 at 30 fps with stereo AAC, ending on the official Mac App Store badge. The notifications are illustrated. The end card, illustrated footage and approximately 0.28 Mbps overall bitrate may not meet App Preview requirements. The same cut is the only finished promotional edit; there is no separate website or social cut. There is no approved poster or localized media set. Confirm provider-mark rights before publishing marked assets.

The account examples in slide 5 and the badge cut are from the app's [public Demo Mode fixtures](../Source/Services/Providers/DemoProvider.swift); the messages are scripted. Use reserved example-domain addresses for future captures and recuts. For an Apple-compliant recut, start on an actual captured native banner, show the running app, and omit the promotional end card. The rejected native-capture draft did not show the banner and is excluded.

## Genuine captures

The four 2560 × 1600 stills are packaged images of the running app: menu bar (`genuine-captures/01-menu-bar.png`), provider chooser (`genuine-captures/02-gmail-and-outlook.png`), multiple accounts (`genuine-captures/03-multiple-accounts.png`), and read-only access (`genuine-captures/04-read-only-access.png`). They are useful for a real-UI recut and are separate from the five approved captioned graphics. The privacy panel also has collapsed (`genuine-captures/mail-privacy-collapsed-final.png`) and expanded (`genuine-captures/mail-privacy-expanded-final.png`) Settings stills for feature reference.

## Review only

Tip Jar screenshot (`review-only/tip-jar.png`): genuine Settings capture showing the optional U.S. $4.99 tip. Put it in the consumable's App Review screenshot field, never in the public listing or an external marketing bundle. It does not show a completed purchase. The first consumable goes to review with the app, subject to approval.

## External marketing reference

Privacy panel walkthrough (`external-marketing/mail-privacy-final.mp4`): 7.95-second genuine feature demo showing the panel and Copy feedback. It is a reference for external feature education, not an approved campaign asset, App Preview, or network privacy audit. The stylized promotional cut is linked above rather than duplicated here; clear public use separately.

## Twitter launch clip (reel)

The launch clip for Twitter is built by [reel](https://github.com/CoolAssPuppy/reel) from data in this repository. No rendered file is committed.

| File | What it holds |
| --- | --- |
| [`reel.toml`](../reel.toml) | The three videos: 16:9 (1920 × 1080), 1:1 (1080 × 1080) and 9:16 (1080 × 1920) |
| [`brand/brand.json`](brand/brand.json) | Name, tagline, palette, the app's own UI colors and the app icon. ship reads the same file. |
| [`video/launch/cues.mjs`](video/launch/cues.mjs) | The clock for picture and music: shots, captions, moments, music hits and the times for 4K stills |
| [`video/launch/fixtures.mjs`](video/launch/fixtures.mjs) | The mail on screen, from Demo Mode, moved to reserved example domains |
| [`video/launch/launch.mjs`](video/launch/launch.mjs), [`launch.css`](video/launch/launch.css) | The menu bar item, native banner and popover rebuilt in HTML from `Source/Views/MenuBarPopover.swift` in the app's light theme, shown flat |
| [`video/launch/soundtrack.mjs`](video/launch/soundtrack.mjs) | Calm, code-made music from the same cues: a drone, soft pads, singing bowls and quiet chimes. No drums, no voiceover. |

The clip is 23 s and follows the approved script of the stylized cut (`submission-candidates/mac-app-preview-stylized.mp4`), shown flat. Mail Notifier is a simple utility, so it is never tilted.

1. "Receive native macOS notifications whenever you get new mail." A banner springs in.
2. "Works with Gmail and Outlook." A second banner lands, and each provider mark pops in after its name.
3. "Unlimited accounts." A third banner lands and more stack up behind it.
4. "You don't have to keep your mail client or browser open." The banners slide away and an envelope counts 1, 2, 3, with a ring on each new message.
5. "Checks Gmail and Outlook directly from your Mac. No Mail Notifier server handles your email." The envelope flies into the menu bar item, the popover opens, and a new message arrives.
6. The end card.

Captions build word by word, counts and times change with a soft blur crossfade, and a slow glow drifts behind everything. Banners show the app icon, not provider marks.

To build it:

```bash
reel doctor
reel build --dry-run
reel build                              # all three
reel build --only launch-16x9 --stills  # plus six 3840 × 2160 PNGs for image posts
```

Finished files go to `Reel Renders/Mail Notifier/` in Google Drive when Google Drive for desktop is signed in, otherwise `~/Downloads/Reel Renders/Mail Notifier/` (set `REEL_OUT` to change it). Render finals on a Mac with SF Pro installed. `reel doctor` warns when the brand font is missing.

To change the words, the mail, the timing or the colors, edit the cues, the fixtures or `brand.json` and build again. Never edit a rendered video.

## Provenance

- [Migration thread](https://ampcode.com/threads/T-01a21d66-7797-7632-b540-4e6926d25c4f): verified source for the media, repeat-tip metadata changes, and latest submission state. The source candidate ZIP matched SHA-256 `688d686c1a7ce3c0884cd78321c1bbfadc17799d5e57b53bb493fa63555aa51e` after transfer; the ZIP itself is not duplicated here.
- [Launch kit](https://ampcode.com/artifacts/mail-notifier-launch-kit-6e6f53b9-2588-479e-ac4d-39551c0d7a0a): public listing fields and historical capture notes. Its localization tables predate the tip correction; use [app-store.md](app-store.md) for the corrected snapshot.
- Apple references: [screenshot specs](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/), [App Preview specs](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/), and [badge and branding guidance](https://developer.apple.com/app-store/marketing/guidelines/).
