# iOS listing aligned with the submitted Android 3.0 release

Prepared October 3, 2026. **Local draft, not submitted and not certified submission-ready.**

The Android baseline is the October 3, 15:52 EDT production submission recorded at the top of `../ANDROID_RELEASE_STATUS.md`: build 14 plus 22 release/listing changes. Older draft paragraphs in that file and the Google Play asset README predate submission. The matching versioned assets and text are in `../google-play/`.

## Pricing

`pricing-parity.json` records the Android price targets: CAD 4.19/month and CAD 19.99 lifetime; USD 2.99/month and USD 19.99 lifetime. The seven-day app trial does not automatically subscribe or charge the user. After expiry, adding/editing records requires purchase; existing records and exports remain accessible.

The iOS paywall now uses App Store/Apple Account terminology, Apple subscription management, automatic-renewal disclosure, the access benefits, and the no-automatic-trial-conversion explanation. Google Play wording and URL remain unchanged on Android. Actual localized prices still come from the native store catalog, with purchasing disabled while the catalog is unavailable. No fabricated fallback price is shown.

App Store Connect currently requires sign-in. Existing Apple product IDs, subscription duration, prices, territories, and any introductory offers have **not** been verified. Preserve the existing Apple app and products; do not rename products based solely on the Android IDs. Check every offered storefront against Android's actual price schedule, not just the two recorded markets. Do not add an Apple introductory subscription offer that silently changes the existing app-managed trial behavior. Explain the trial model in review notes and resolve any Apple review requirements before submission.

## Text

`listing-copy.json` derives EN/FR/ES descriptions and release notes directly from the submitted Android copy. Changes are limited to store terminology and Apple purchase/trial disclosures. Names/subtitles are within 30 characters and descriptions within 4,000. Store localization does not imply Spanish app support: Spanish copy explicitly states the interface is French and English.

Claims preserved: local records, no account, jobs/shifts/tips, earnings, calendar, optional reminders, PDF/year/CSV exports, backup/restore. No cloud sync, new backend, payroll/tax processing, Spanish interface, password-encrypted JSON backup, or cross-store purchase-transfer claims were added. No fixed prices appear in public listing copy because prices vary by storefront.

## Screenshots

`screenshots.json` locks the exact six-image order, English/French headlines, captions, and SHA-256 hashes of the submitted Android artwork:

1. Home — Your shifts. Your tips.
2. Tips — Log your tips. See your total.
3. Calendar — Your schedule, at a glance.
4. Stats — Know what you earn.
5. Jobs — Every job. One app.
6. Exports — Paperwork, made simple.

Keep the sage `p.` logo, cream/sage/brown palette, Fraunces and Work Sans, matching feature claims and fictional data. The Android artwork contains web captures at 1080×1920; it is **not** an upload-ready iOS set. Replace the inner captures with actual iOS screens and render at accepted Apple dimensions. Target 1320×2868 for the large-iPhone set. This app declares iPad support, so native iPad verification and its required screenshot set are also needed. Never stretch Android images or add an iPhone frame to imply they are native iOS captures.

Use the same screenshot story with Apple-appropriate system UI. Show meaningful sample data and the current app experience; do not include Google Play branding, Android system bars, unverified features, or purchase prices in the artwork. Paid-access requirements must be clear in the listing and screenshot context. Native iOS captures and final artwork remain outstanding; all `iosAsset` entries intentionally remain null until real files are reviewed.

## Completion gates

- Sign in to App Store Connect and inspect the existing app, products, prices, territories, and current metadata.
- Compare Apple metadata with these drafts before saving changes; no publication is authorized in this phase.
- Capture and inspect the six real iPhone screens in English/French, plus required iPad assets. Verify native file dimensions and complete the manifest.
- Verify local StoreKit and Apple sandbox purchase, restore, renewal, cancellation and expiry on this corrected build.
- Recheck disclosures and functionality against the final binary before any submission. This preparation does not guarantee Apple approval.

Sources checked October 3, 2026: [Apple accurate metadata and subscription guidelines](https://developer.apple.com/app-store/review/guidelines/), [product-page guidance](https://developer.apple.com/app-store/product-page/), and [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).

## Verification of this change

TypeScript and all 44 tests in eight suites passed. The iOS Release simulator build succeeded, was installed, and its purchase screen was inspected: Apple wording, access benefits and trial explanation are visible; absent StoreKit catalog prices show unavailable status with purchase buttons disabled. No Google Play wording is present in the iOS purchase sheet. Actual Apple product prices and purchases are not verified by this check.
