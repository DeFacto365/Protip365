# Calendar rows — 2026-10-05

Replaced the fixed 42-cell calendar with monthCells, which computes only whole weeks containing the month and respects the user's week start. October 2026 with Monday start now has five rows; four and six rows remain possible when required.

Validation: 57 tests across 10 suites and TypeScript pass. Calendar regression checks include four/five/six-row months, leap February, and all seven week-start options. Identical calendar logic was visually verified on the iOS simulator. No new Android native build or store publication performed for this change.
