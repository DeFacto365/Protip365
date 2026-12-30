# iOS from completed Android 3.0

See `IOS_SCREEN_COMPARISON_2026-10-03.md` for the later wrong-workspace diagnosis, corrected Xcode handoff, source hashes, and all twelve landing-page comparisons. The website mockups are not pixel-identical to the released Android implementation.

## Correct baseline

The first iOS attempt used the older working checkout at `11ae0b3` with uncommitted changes. It did **not** match the completed Android app. Its functional test results cannot be used as acceptance evidence for this version.

This implementation starts at `ebc062a` (Android 3.0, version code 14) from the completed `android-release` worktree. The working branch is `codex/ios-android-parity` in `/Users/jacquesbolduc/.codex/worktrees/ios-android-parity/Protip365`.

The shared `src/ui.tsx`, `src/brand.ts`, assets, fonts, screen layouts, navigation, data model, encrypted SQLite storage, and billing logic come directly from that Android release. Sage/cream colors, Fraunces 500/600 headings, Work Sans 400/500/600 text, rounded cards, logo, leaf artwork, and Lucide navigation icons are shared rather than recreated for iOS. The Apple bundle ID remains `com.protip365.monthly`, team `2VNLA63QB4`.

## iOS adaptation

- Generated the native project with Expo SDK 57 and CocoaPods. First launch identified the iOS 27 scene-lifecycle requirement. Updated Expo to 57.0.26 (the 57.0.23-compatible patch range) and expo-build-properties to 57.0.22, then enabled `ios.enableSceneSupport`. See [Expo scene support documentation](https://docs.expo.dev/versions/v57.0.0/sdk/build-properties/#pluginconfigtypeios). The startup crash must not be confused with a successful simulator run.
- iOS date/time fields open a branded modal with a native spinner and localized Done/Cancel controls. Edits are staged until Done; Cancel leaves the original value intact. Android retains its existing native dialog.
- Added `app/scripts/build-ios-simulator.sh` to reproduce the Release simulator build from this source.

## Verification

- TypeScript passed after the picker adaptation.
- Current automated tests: 7 suites, 39 tests passed.
- Fresh simulator: `ProTip365-Android3-iOS`, iPhone 17 / iOS 27.0, UUID `054D41A8-20E1-4569-9E4E-0648F539824A`.
- Android native `assembleDebug` passed after the Expo compatibility update (545 tasks); earlier JavaScript export also passed after the picker adaptation. No production/emulator installation was overwritten.
- iOS Release simulator build passed after scene support was enabled; installed and launched on the fresh QA simulator.
- After the Mac was unlocked, visually checked the welcome screen, employer onboarding, keyboard, time-picker modal, dashboard, calendar, statistics, shift entry, tips entry, and profile. Sage/cream/blush cards, brown controls, Fraunces/Work Sans, logo, leaf artwork, and five-item navigation match the completed Android design references.
- Completed onboarding using a separate synthetic employer (`iOS Parity`), exercised the time-picker Cancel control, and accepted the notification permission prompt. Reminder delivery itself has not been verified.
- Saved a six-hour test shift with $50 cash tips at $13.30/hour. Dashboard displayed $50 net tips and $21.63 hourly earnings. The record and totals survived terminating and relaunching the app.
- Switched to French and visually checked localized dashboard labels and currency; restored English for handoff.
- The supplied SpringBoard crash report is timestamped 17:02, before the corrected app launch around 17:19. The corrected app subsequently ran for approximately 28 minutes and passed the explicit restart check. The screenshot alone does not establish the cause of the earlier simulator-system crash.
- Larger text, app locking, backup/restore, reminder delivery, and StoreKit purchase/restore still require verification on this corrected baseline. Earlier results from the superseded build are not acceptance evidence.

Logs: `/tmp/protip-ios-android3-build.log`, `/tmp/protip-ios-android3-rebuild.log`, `/tmp/protip-ios-parity-final-tests.log`, `/tmp/protip-android3-parity-build.log`.

## Scope and device handoff

Android 3.0 currently provides English/French, a consistent light theme, and JSON backup files; the database itself is encrypted. Spanish, adaptive dark colors, and password-encrypted backup files from the earlier plan are not part of this Android release. This port preserves the actual release baseline; those additions need a separate scope decision.

Local StoreKit results from the superseded build do not validate this version. Apple sandbox purchases, signing, and physical-device behavior remain unverified. Connect an unlocked, trusted iPhone with Developer Mode enabled and make the existing Apple developer account available in Xcode for that stage. Nothing has been uploaded to TestFlight or the App Store.

Required reference: [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/). Native build output is ignored; regenerate it from the checked-in shared source.

## Later store-parity follow-up

See `app-store/README.md` for Android-submission-aligned listing drafts, pricing targets and screenshot requirements. Subsequent changes add iOS-specific billing wording and the Apple subscription-management URL; the earlier 35/37 source-hash count is a snapshot before this follow-up. Android translations and management routing are covered by new regression tests. TypeScript and 44 tests in eight suites pass. App Store Connect configuration and final native marketing screenshots remain unverified.
