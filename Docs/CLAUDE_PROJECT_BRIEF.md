# ProTip365 | Independent advisor briefing for Claude

Claude, I’m the owner of ProTip365. I’d like you to be my independent advisor as I decide what to do next with a live mobile app. Start by getting familiar with the product and checking the evidence below. Form your own view, including where you disagree with decisions made by me or previous agents.

**For this first conversation, stay read-only.** Please don’t edit files, open pull requests, change store listings, deploy anything or contact anyone. I’ll bring you specific decisions after we establish a shared understanding.

## What a customer does

ProTip365 helps servers, bartenders and other tipped workers answer two questions after a shift. How much did I keep in tips? What did I earn per hour including wages?

A worker sets up one or more jobs with pay rates, plans shifts on a calendar and records actual hours, unpaid breaks, cash and card tips, pool distributions and tips paid out. They can compare jobs and periods, track a weekly tip goal and export statements. The app supports English, French and Spanish. It is a personal record keeper. It does not run payroll or file taxes.

For a concrete check, imagine six paid hours at $15 per hour, $40 cash tips, $60 card tips and $10 tipped out. With no other income, the worker should see $90 net tips, $90 wages and $180 total, or $30 per paid hour. A planned shift should stay out of those earnings until recorded as worked.

## Product decisions already in effect

- No account or employer connection is required. Records live on the device in encrypted SQLite. There is no automatic cross-device sync. An optional passcode and supported biometrics protect access.
- Users can export CSV or PDF and move their records through JSON backup and restore. JSON backups are readable. Restoring a purchase restores access, not the user’s records.
- A seven-day trial starts locally without a subscription or automatic charge. After expiry, users can still read and export records. Adding or editing requires monthly access or a one-time lifetime purchase. Existing iOS annual subscribers retain access.
- Treat existing records, paid access and upgrade compatibility as priorities when evaluating changes. If you question a product decision, explain the user impact and what evidence would change your view.

## Where to look

[GitHub repository](https://github.com/DeFacto365/Protip365) · [Frozen source baseline](https://github.com/DeFacto365/Protip365/tree/f41471e9aadbb0229f7408a77e6a388682cc3bc9) · [Public website](https://www.protip365.com/)

The following release details were checked on December 30, 2026. If reading this later, identify the revision you inspected and flag anything that has changed.

| Platform | Production release | Source on main | Store evidence |
| --- | --- | --- | --- |
| Android | 3.0.2, code 16 | [app](../app/) | [Google Play](https://play.google.com/store/apps/details?id=com.defacto365.protip365) · Console showed 100% rollout |
| iOS | 3.0.2, build 5 | [app-ios](../app-ios/) | [App Store](https://apps.apple.com/app/id6751759695) · App Store Connect showed Ready for Distribution |

Both projects use Expo 57, React Native and TypeScript. They came from separate release snapshots. Each has its own package lock, platform configuration and billing behavior. A change in one folder does not propagate to the other. Compare the two before assuming parity.

1. Start with the [root README](../README.md) and [release evidence](releases/3.0.2/STATUS.md). Older October handoffs include superseded review statuses and draft features.
2. In each project, trace a shift from `src/App.tsx` and `src/forms.tsx` through `src/domain.ts` and `src/storage.ts`. Check `src/earningsFlow.test.ts` and `src/AppFlow.test.ts` for expected behavior.
3. Review `src/billing/`, `src/security/` and `src/legacy.ts` for purchase, lock and upgrade behavior. The repository also contains historical Supabase material. Verify actual usage from the app before drawing conclusions.
4. For positioning, compare [store copy](app-store/listing-copy.json), [marketing assets](marketing/) and [website files](website-live/) with the public pages. Local drafts may differ from published material.

## Evidence and uncertainty

The baseline was verified against a fresh GitHub clone. All 52 Android and 56 iOS release manifest entries matched. TypeScript checks and 100 Android plus 109 iOS automated tests passed. Store version and build identifiers matched. The sync did not independently reproduce the store binaries or repeat physical-device testing.

GitHub initially reported 84 dependency alerts during the baseline push. The next push reported 220, including 8 critical. These are repository-level counts. Which alerts affect shipped dependencies, development tools or both projects remains unverified. Consult [Dependabot](https://github.com/DeFacto365/Protip365/security/dependabot) if you have access. Apple also displayed a January 15, 2027 deadline for age-rating answers about location sharing and dating. Check whether these items are still open before treating them as current issues.

I haven’t supplied customer interviews, retention, conversion, revenue or acquisition data. Don’t infer commercial performance from the code or store availability. If you lack access to a source, say what you could verify and what remains uncertain.

## Your first reply

Keep it under 400 words, in plain language.

- Summarize who the app serves, why someone would keep using it and how it makes money.
- Identify up to three assumptions worth challenging. Separate observed facts from your judgment and cite specific files or public pages.
- Ask me the two or three questions whose answers would most affect your advice.

Stop there and wait for my priorities before proposing a roadmap or implementation.
