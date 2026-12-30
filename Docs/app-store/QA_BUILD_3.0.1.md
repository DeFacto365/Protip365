# iOS 3.0.1 (4) QA candidate

Prepared October 5, 2026 from the active ios-android-parity worktree with the earnings, review, calendar, keyboard, independent lock, export-layout and localized-link fixes.

## Live App Store Connect verification
- Safari session authenticated.
- Published 3.0.0 (3): Ready for Distribution; automatic release selected.
- Monthly com.protip365.premium.monthly: Approved.
- Lifetime lifetime_unlock: Approved, non-consumable.
- Existing Canadian sandbox accounts available. No account credentials changed and no purchase history cleared.
- Existing internal ProTip365 group has four testers and automatic Xcode build distribution.

## Candidate status
- Source version updated to 3.0.1, iOS build 4; Android version unchanged in this checkout.
- Native prebuild and CocoaPods completed.
- Device archive and simulator builds in progress. No upload confirmed yet.

## Required device checks
- Upgrade preserves existing employers, historical wages, shifts and settings.
- Face ID can be enabled without an app PIN; successful unlock, cancellation, background/resume and failure behavior.
- PIN and recovery paths, including incorrect attempts and disabling lock after authentication.
- TestFlight/sandbox monthly purchase, cancellation, restore, expiry; lifetime purchase and restore. Confirm the checkout is sandbox before completing any transaction.
- Existing subscriber access; app-managed seven-day trial has no extra introductory store trial.
- Check keyboard navigation after onboarding and Settings edits on the final build.

No physical iPhone was connected at preparation time. Simulator and approved product statuses do not prove these device/purchase checks.

## Follow-up verification
- Apple monthly introductory-offer list is empty: no extra store trial configured.
- Simulator 3.0.1 (4) build succeeded. Existing $132.50 weekly/$392.30 monthly records persisted; Settings name keyboard dismissed with Terminé and restored navigation.
- TypeScript and 17 targeted flow/keyboard/platform tests passed.
- First archive succeeded, but export rejected a regenerated aps-environment entitlement absent from the existing App Store profile. Added local-notifications config plugin in both active checkouts. Config introspection and native prebuild now produce no remote-push entitlement; local reminder scheduling remains unchanged. Corrected archive rebuild in progress.

## Upload succeeded
- Corrected archive succeeded and codesign verification passed.
- App Store Connect upload succeeded (EXPORT SUCCEEDED), October 5, 2026. Version 3.0.1 build 4; public Xcode 27A266a / iOS SDK 27.0.
- Nonblocking symbol warnings remain for prebuilt React, ReactNativeDependencies and Hermes frameworks, as with the previous release. They can limit native crash symbolication.
- Archive: /tmp/ProTip365-3.0.1-4.xcarchive. Logs preserved in ~/Library/Application Support/ProTip365/releases/3.0.1-4.
- Apple processing/export-compliance availability check pending; no production review submission made.

Safari verified TestFlight Build Uploads shows version 3.0.1 build 4 as Processing. Physical-device security and fresh sandbox purchase/restore checks remain unverified.

## Processing/compliance follow-up

- Refreshed TestFlight in Safari: version 3.0.1 build 4 finished processing.
- Completed encryption questionnaire: standard encryption in addition to Apple OS; France excluded, matching existing distribution decision.
- Refreshed and verified build 4 status `Ready to Submit`, assigned to internal group ProTip365. This is not a production submission or proof of an installed TestFlight test.

## Production submission — October 5, 2026

User explicitly instructed release after receiving test availability email. Created App Store version 3.0.1, attached build 4, entered English (US), French (Canada), and Spanish (Spain) release notes. Submitted review item 038adfd2-f82b-4235-9d3d-d6ae725bc589. Safari verified `1 Item Submitted` and `3.0.1 Waiting for Review`. After submission, confirmed Automatically release this version = 1 and Release update to all users immediately = 1. No claim of public release or completion of outstanding physical-device/billing QA.
