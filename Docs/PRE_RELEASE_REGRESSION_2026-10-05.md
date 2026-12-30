# Pre-release regression report — October 5, 2026

## Outcome
Local regression round completed with 91 iOS tests (17 suites) and 84 Android tests (15 suites) passing, plus TypeScript and native builds. This is not complete production/device certification: outstanding gates are listed below. No store upload, version bump, or publication occurred.

## Defects corrected during this round
1. Privacy, Terms and Help previously omitted the app language. Both checkouts now use explicit ?lang=fr or ?lang=en from Settings; the purchase sheet receives the same current language for Privacy/Terms. Public site already supports these parameters. Safari verified French Privacy and Terms; the iOS app's French Privacy button opened the French page directly.
2. Statistics “Best day” incorrectly used all history while the other figures respected Week/Month/Year. Both checkouts now calculate the best weekday from the selected period. New full-app regression switches Week to Month with a higher prior-week result. Native iOS verification changed the current-week result from Friday to Monday correctly.

## Automated regression coverage
- Earnings: salary plus net tips/other income, six-hour and three-hour reported cases, unpaid breaks, overnight work, cent rounding, weighted hourly averages, per-shift average, planned/missed/cancelled exclusions, period boundaries, snapshots of historical wages.
- Full App workflow: review does not persist, cancel discards, final Save persists once, editing/cancelling preserves original record, disk-write failure retains a retryable draft, trial expiry at final Save blocks writes without losing draft, settings language flows to external links and purchase sheet.
- Forms: malformed/negative money blocked; decimal commas accepted; planned-to-worked transition on review; employer reselection preserves existing hours/rate.
- Storage/security: encrypted database initialization, invalid keys and encryption failures, serialized writes, failure recovery, inherited credentials, PIN/recovery rotation, throttling, independent biometric access, cancellation, prompt/background races and storage gating.
- Billing state: seven-day trial, clock rollback, lifetime persistence, monthly expiry, pending/cancelled purchases, restore and revocation. These are mocked store responses, not fresh real store transactions.
- Exports/backup: JSON round trip, cancelled restore, malformed JSON/schema/relationships rejected without write, CSV formula quoting and cents, French PDF escaping and totals, unworked shift exclusions.
- Reminders: overnight trigger plus offset, recorded shift exclusion, permission denial, cancellation of owned alarms and snoozes while preserving unrelated notifications.
- Calendar: four/five/six-week months, all seven week-start choices, 48 months spanning leap and non-leap years including 2100 (336 combinations). Domain/legacy suites also pass under Europe/Paris and UTC; full Android run under America/Toronto.
- Keyboard: visibility/dismissal events and cleanup, navigation dismissal, single-line submission and multiline behavior in source review.

## Native and live evidence
- iOS simulator Release built using public Xcode 27 and ad-hoc simulator signing. Installed over existing QA data without uninstall/erase.
- Native entry: six paid hours at $18.75 + $20 cash tips = $132.50; hourly $22.08. Review shows Save/Cancel only. Saved dashboard: today/week/average $132.50, month/year $392.30 including existing $259.80 shift.
- Cold reinstall/relaunch preserves the new shift and French settings. French weekly Statistics shows Monday and $132.50 after the best-day fix.
- French statement caption is above the horizontally scrollable table, with short Ventes column. Existing fixture: $205 received minus $25 shared = $180 to declare. Export produces a 47 KB PDF and native share sheet. Nothing was sent externally.
- Keyboard Done/Terminé works above the iOS decimal wage field. Earlier native text/number-pad dismissal evidence is in KEYBOARD_CALENDAR_QA_2026-10-05.md.
- Android standalone Release QA APK built with bundled JS, debug certificate and separate package com.defacto365.protip365.sessionqa through temporary Gradle init configuration. Production app/package/signing config preserved. Installed and launched on ProTip365_QA_API36; no AndroidRuntime/ReactNativeJS error observed in filtered startup logs.
- Android manual interaction remains blocked: desktop computer-control cannot bind the standalone emulator; Android Studio device/mirroring controls did not expose a reliable interactive screen. Build/launch is not UI validation.

## Remaining release gates
- Complete Android native walkthrough (forms, keyboard, navigation, exports, persistence, responsive layouts).
- Real-device biometric/PIN lifecycle and recovery, accessibility/spoken output and small-screen checks for the final build.
- Fresh store-signed upgrade and sandbox billing/restore checks for the release candidate. Current mocked tests and separate QA package cannot prove those.
- Device delivery of reminders and real mail-app composer should be rechecked on the final candidate; automated adapter tests do not establish OS delivery.

## Artifacts and logs
- iOS: /tmp/protip-ios-keyboard-build/Build/Products/Release-iphonesimulator/ProTip365.app
- Android QA only: app/android/app/build/outputs/apk/release/app-release.apk (do not upload this debug-signed separate-package APK)
- /tmp/protip-extensive-ios-tests.log; /tmp/protip-extensive-android-tests.log
- /tmp/protip-extensive-ios-build.log; /tmp/protip-extensive-android-build.log
- /tmp/protip-timezone-paris.log; /tmp/protip-timezone-utc.log
- Temporary QA package/signing override: /tmp/protip-qa.init.gradle. Not added to production configuration.

## Follow-up native QA
Android emulator interaction is now available through Android Studio docked Running Devices. French onboarding, six paid hours at $13.30 plus $20 tips = $99.80 (average hourly $16.63), review Save/Cancel, cancel without persistence, save and cold-relaunch persistence passed. Home period totals and per-shift average matched; weekly Stats agreed. October calendar showed five rows. French statement caption and columns displayed correctly; PDF generation opened the Android share sheet. Nothing was sent.

Found partially hidden bottom navigation following onboarding/keyboard use. Both App.tsx files now reset KeyboardAvoidingView when switching between flow and tab layouts. Android Release rebuild and installation passed; employer input, Terminé dismissal and return to visible bottom navigation passed. Fresh onboarding reproduction and iOS native verification of this latest adjustment remain pending. TypeScript and seven AppFlow/KeyboardDismissBar tests passed in each checkout afterward.

Remaining: Android settings/security and responsive checks; physical-device security (only simulated devices connected); fresh store-signed upgrade and sandbox purchases/restores. Safari App Store Connect was signed out. User has been asked to connect/unlock phones and sign in. No production upload/submission occurred; this APK remains a separate, debug-signed QA package. This follow-up supersedes the earlier Android interaction-blocked statement above.
