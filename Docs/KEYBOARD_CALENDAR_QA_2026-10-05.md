# Keyboard and calendar fixes — 2026-10-05

- Calendar computes only the whole weeks needed to contain the selected month, respecting the user's week start. Applied in both release checkouts. October 2026 with Monday start is five rows; four- and six-row months remain valid.
- iOS has a Done/Terminé keyboard bar outside scrolling content, interactive scroll dismissal, single-line Done submission, and dismissal when navigating. Security forms have keyboard avoidance and the same bar.
- iOS: 71 tests across 14 suites pass; Android: 57 tests across 10 suites pass. Both TypeScript checks and diff whitespace checks pass.
- Public Xcode 27 simulator Release build passed. Use CODE_SIGN_IDENTITY=- for simulator signing; CODE_SIGNING_ALLOWED=NO causes SecureStore/Keychain access to fail in the simulator.
- Installed over existing ProTip365-Store-iPhone simulator data without erasing it. Native UI confirmed October's five rows, Done visible above the name keyboard, successful dismissal restoring navigation, and successful dismissal of the weekly-goal decimal keyboard.
- Simulator bundle: /tmp/protip-ios-keyboard-build/Build/Products/Release-iphonesimulator/ProTip365.app. Build log: /tmp/protip-keyboard-native-signed.log.
- Physical device validation and store publication remain pending. No production release or version bump performed.
