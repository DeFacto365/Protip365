# iOS / Android / landing-page comparison — October 3, 2026

## Wrong-logo cause and corrected handoff

The reported cocktail-glass logo is the `icon-brand-ivory.png` asset in the older primary checkout. On inspection, Xcode was open on `/Users/jacquesbolduc/github/Protip365/app/ios/ProTip365.xcworkspace`, and its run destination was the old `ProTip365-Current-iOS` simulator. That simulator and the correct one were both booted. The earlier handoff did not prevent launching the obsolete app.

Closed that Xcode workspace, shut down the old simulator without erasing it, and renamed it `OBSOLETE-ProTip365-old-design`. Opened the workspace under `ios-android-parity` and selected `ProTip365-Android3-iOS` as its run destination. The installed app's home-screen icon was visually verified as the sage `p.` mark; see `ios-parity-evidence/ios-launcher.png`.

The correct source is `/Users/jacquesbolduc/.codex/worktrees/ios-android-parity/Protip365`, branch `codex/ios-android-parity`, based on Android release commit `ebc062a`. Run `bash app/scripts/run-ios-simulator.sh` from this checkout to rebuild, install, and launch that source on the dedicated simulator. It does not reuse a cached build without rebuilding, erase data, or target a physical device.

## Source comparison

Compared every file in Android release `app/src` and `app/assets` against the iOS checkout: **37 files, 35 byte-identical**. `ios-parity-source-manifest.json` records both SHA-256 hashes for each file. This includes identical palette, fonts, logo, splash, launcher assets, copy, navigation, storage, domain, and billing code.

The only two changed source files are `App.tsx` (passes translation into two date fields) and `forms.tsx` (adds a Done/Cancel modal for the iOS native spinner). The screen JSX is otherwise the Android release implementation. Source identity establishes implementation parity, not pixel identity across operating systems or completion of runtime QA.

## Twelve-screen comparison

Inspected all twelve rendered phone examples on [the live landing page](https://www.protip365.com/) individually. They are HTML/SVG mockups with sample data, rather than embedded photographs of the released Android binary. Their common branding matches Android, but the mockups and released implementation are not identical. The following differences must not be misreported as iOS-only regressions.

| Screen | Android implementation used by iOS | Difference from landing-page example |
| --- | --- | --- |
| 1. Welcome | `App.tsx`, `welcome`; same sage logo, leaf, title, actions | Native release places logo/title/promise in one sage card, supports EN/FR, and adds backup restore. Website has a separate illustration and three language chips. |
| 2. First job | `forms.tsx`, `JobForm`; same roles, wage, employer colors | Native release also asks usual start/end hours and unpaid break. iOS opens its native time spinner inside the branded modal. |
| 3. Week and reminder | `App.tsx`, `setup`; same weekday chips, reminder, goal | Native release uses a full-width goal field rather than the mockup's compact inline goal card. |
| 4. Reminder | `platform.ts`; identical notification scheduling and routing source | Website shows a simulated lock screen. Real notification chrome is rendered by each OS; delivery and actions on this iOS build remain unverified. |
| 5. Job and hours | `forms.tsx`, `HoursForm`; same job selection, date, hours, break | Native release exposes a date field and its current planning controls; website uses a simplified sample form. Picker presentation differs by OS. |
| 6. Tips | `forms.tsx`, `TipsForm`; same cash/card/pool/tip-out inputs and increment chips | Native release keeps its shipping fields and fixed save summary. Mockup spacing and helper wording differ. |
| 7. Saved summary | `App.tsx`, `saved`; identical success, totals, comparison, Undo/Edit | Native release has a large sage net-tip card and separate hourly/hours cards; website has two small cards. |
| 8. Home | `App.tsx`, `home`; identical weekly/monthly/hourly totals and recent shifts | Native header, labels, and card spacing differ from the mockup. Goal progress depends on a configured goal; sample amounts are not acceptance values. |
| 9. Calendar | `App.tsx`, `calendar`; identical grid, employer legend, day records | Native release includes adjacent-month cells and planning/add controls; mockup is simplified. |
| 10. Stats | `App.tsx`, `stats`; identical ranges, totals, chart, job breakdown | Native release uses its shipping colored cards and chips; website shows a white summary and segmented range control. |
| 11. Me / exports | `App.tsx`, `me`; identical jobs, exports, backup, preferences | Native export actions are separate rounded buttons; mockup groups icon rows into cards. |
| 12. Tip statement | `App.tsx`, `statement`; identical job/range, totals, table, PDF action | Native release has editable date controls and a horizontally scrollable detailed table; website uses a compact static example. |

## Runtime evidence and remaining limits

On the correct iOS simulator, the welcome, job, week setup, hours, tips, saved summary, home, calendar, stats, and profile were exercised in the preceding verification; this follow-up also opened and inspected the native tip-statement screen and launcher icon. Test records are synthetic. Shift saving and cold restart preserved $50 net tips and $21.63 hourly earnings for a six-hour shift at $13.30/hour.

Android's existing QA emulator reports version 3.0.0, version code 14. The computer-control tool could not bind its standalone emulator window; permission to use adb taps/screenshots was requested. Do not claim a fresh twelve-screen Android/iOS screenshot-pair audit until that is completed.

The prior 39-test/TypeScript passes and native build results are recorded in `IOS_ANDROID3_PARITY_2026-10-03.md`. The new build/install/launch script completed successfully (`** BUILD SUCCEEDED **` in `/tmp/protip-ios-launch-handoff.log`) and launched `com.protip365.monthly` on the intended simulator. Shell syntax checks and `git diff --check` passed. No shared visual design changes were made in this follow-up. StoreKit, real-device behavior, reminder delivery, and the remaining full functional checks are still separate verification work. Nothing was published.

## Later store-parity follow-up

See `app-store/README.md` for Android-submission-aligned listing drafts, pricing targets and screenshot requirements. Subsequent changes add iOS-specific billing wording and the Apple subscription-management URL; the earlier 35/37 source-hash count is a snapshot before this follow-up. Android translations and management routing are covered by new regression tests. TypeScript and 44 tests in eight suites pass. App Store Connect configuration and final native marketing screenshots remain unverified.
