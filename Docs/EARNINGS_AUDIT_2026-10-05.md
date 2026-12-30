# Earnings audit and correction — 2026-10-05

## Reproduction and finding
User screenshot: 17:00–20:30, 30-minute unpaid break, hourly wage 18.75, net tips 20.00. Paid hours = 3; wages = 56.25; total earnings = 76.25; average hourly earnings = 25.42. The original arithmetic was correct, but tips dominated the UI and total earnings were absent from the saved-shift screen.

## Updated on iOS and Android release checkouts
- One shared earnings function: rounded shift wages + net tips + any retained legacy other income.
- Today, week, month, year dashboard values show total earnings.
- Average per shift = total earnings / recorded shift count.
- Saved shift and tip-entry preview prominently show total earnings with wages and tips breakdown.
- Calendar, recent shifts, statistics charts, employer comparisons and weekday comparisons use total earnings consistently.
- Secondary hourly metric labeled Average hourly earnings / Revenu horaire moyen and marked /h.
- Shift hourly wage is visible/editable; historical wage snapshots remain intact when a job changes.
- Reselecting the already-selected employer no longer resets the entered shift times/break/rate.
- CSV includes total and hourly earnings; scheduled/unworked rows no longer report earned wages.
- Annual PDF includes other income and total earnings. Tip declarations remain tips-only.
- Tip goals remain explicitly tip goals.

## Validation
- iOS: typecheck passed, 63 tests passed across 12 suites, native iOS JavaScript bundle exported successfully.
- Android: typecheck passed, 56 tests passed across 10 suites, native Android JavaScript bundle exported successfully.
- Regression coverage: exact screenshot, six paid hours, overnight/breaks, mixed wages, cent rounding, average per shift, form preview/save, historical rate, invalid rates, CSV and PDF.
- No new device UI verification or signed native release archive in this audit. Existing native release builds have not been replaced.
- Changes are local; NOT uploaded or published to either store.
