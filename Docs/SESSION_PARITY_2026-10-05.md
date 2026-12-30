# Android parity audit — October 5, 2026

Compared active Android source with the iOS parity checkout for all user-requested changes from the preceding session.

| Change | Android result |
| --- | --- |
| Earnings | Salary plus net tips and other income; daily, weekly, monthly, yearly totals; average per shift; explicitly labeled average hourly earnings. Shared domain and export implementations match iOS. |
| Shift wage | Editable snapshot rate and preservation when reselecting the same employer. |
| Statement | Long sales caption above the table, short column headings, fixed-width horizontally scrollable columns and matching PDF layout. |
| Review step | Only Save and Cancel recording; data is committed only on Save. |
| Calendar | Only whole weeks needed for the month; shared monthCells implementation matches iOS. |
| App lock | Biometrics can be enabled without an app passcode; either or both work. Removing an app code retains biometrics. Authentication protects changes; device credentials remain a system fallback in biometric-only mode. Uses Android biometric terminology. |
| Keyboard | Done bar on Android keyboard events, Done submits and blurs single-line fields, multiline retains newlines, drag dismissal, dismissal on navigation/date-picker opening, and keyboard avoidance in security forms. |
| Suggestions | Identical localized mail-app draft to info@protip365.com; no backend. |
| Trial and purchases | Existing seven-day app trial and monthly/lifetime choices retained. Added matching explanation that trial never automatically charges. Google Play product IDs and billing integration preserved. |

The iOS date spinner presentation and Apple-specific purchasing/signing configuration remain platform-specific. No store settings or production artifacts changed.

Validation: 64 tests in 12 suites, TypeScript, diff whitespace checks, Android production JS export, and Gradle assembleDebug all pass. Native debug APK: app/android/app/build/outputs/apk/debug/app-debug.apk. Logs: /tmp/protip-android-parity-tests.log, /tmp/protip-android-session-bundle.log, /tmp/protip-android-parity-native.log. The Gradle project requires PROTIP_STORE_FILE even for debug configuration; debug.keystore was used only to satisfy configuration, and assembleDebug used its existing debug signing configuration. Native biometric prompts and keyboard layout still require an Android device/emulator run before publication. No emulator was connected during this audit.
