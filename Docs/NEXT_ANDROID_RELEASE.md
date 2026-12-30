# Next Android release: Settings improvements

User requested both features on October 3, 2026. Implemented locally on `codex/android-settings-lock-suggestions`, based on Android build 14 source (`ebc062a`).

- Me > Settings > App lock: optional six-digit passcode, confirmation, recovery key, authenticated change/removal, optional supported strong biometrics. Locks when leaving the app; preserves inherited passcodes.
- Me > Settings > Suggestion: opens the user's email app with recipient info@protip365.com and a localized subject/body. The user writes and sends the email. A clear fallback displays the address when no mail app can open.
- French and English copy. Android uses biometric terminology, iOS uses Face ID / Touch ID.

Before the next Google Play upload: choose the release version and increment Android versionCode above 14; run native Android setup/unlock/background/recovery/biometric and email-composer checks; build and sign the release using the existing signing configuration. This change has not been uploaded to Google Play and does not change the submitted build-14 artifact.

Validation: TypeScript and 48 tests in nine suites pass, including inherited credentials, throttling, recovery rotation and lock-gate lifecycle. Native Android verification is pending the next release build.

## In-app Brevo follow-up
Suggestion now uses an in-app form with optional reply address, fixed recipient info@protip365.com and Brevo server delivery, replacing mailto. Shared source and backend files copied from the iOS parity checkout. TypeScript and 54 tests pass. Brevo domain and sender verified; dedicated API secret/source-IP authorization and real delivery test remain pending. Update privacy disclosures for submitted suggestions before release. See the iOS checkout deployment resume for exact backend/DNS status.

## Final decision: mail app (October 3, 2026)
User clarified the apps are local-only and requested the simple mail-app option. Suggestion now opens a localized mailto draft addressed to info@protip365.com in both native apps. No backend request, device identifier, reply-address form or Brevo integration remains in this feature. Removed the newly added backend source/config/tests from both checkouts. Passcode/biometric settings are retained.
The unused Supabase endpoint and private metadata migration were already deployed before this correction and remain remotely; BREVO_PROTIP_API_KEY was never stored there, so that endpoint cannot send mail. Brevo key/dialog, sender and DNS setup remain unused. Do not resume Brevo integration or upload the older IPA.

## October 5 parity audit
All subsequent session changes are now present on Android. See SESSION_PARITY_2026-10-05.md for the complete checklist and validation. Biometrics no longer require an app passcode; keyboard dismissal and trial explanatory copy are included. 64 tests, type checking, Android JS export and native debug build pass. Still not uploaded or published.

## 2026-10-05 signed release and internal upload

- Bumped Android candidate to version 3.0.1 / versionCode 15, production package com.defacto365.protip365.
- JDK 21 signed bundle build succeeded (5m33s); registered upload certificate verified.
- TypeScript passed; all 84 tests / 15 suites passed; git diff --check clean.
- SHA256: 7b8bd9f4b20e78367cbf4ce6e43074df8c524e2dc3f716806fe287abbf6732d2.
- Existing Play service account authenticated successfully. Before upload, production and internal tracks both reported build 14 completed.
- Uploaded build 15, updated internal track with English/French release notes, validated and committed edit 10290191872218880924. Fresh edit read verified internal versionCodes [15], status completed.
- Production was not changed. Play Store emulator still showed Open and old Oct 3 release notes immediately after upload; fresh build delivery/billing remains to verify.
- Durable bundle and logs: ~/Library/Application Support/ProTip365/releases/android-3.0.1-15/.
- Only emulator-5554 connected; physical-device security checks still require devices.
