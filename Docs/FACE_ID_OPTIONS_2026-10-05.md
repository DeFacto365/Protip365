# Independent iOS lock options

Face ID / Touch ID appears before passcode setup. App passcode and system authentication can be enabled separately or together. Hardware capabilities select the iOS label. The lock gate hides app-passcode and recovery fields when no app passcode exists.

The existing lock.enabled key retains its passcode-enabled meaning for migration. Effective lock state is passcode-enabled OR biometric-enabled. Adding or removing a passcode preserves Face ID. Enabling Face ID requires successful biometric authentication. Changing protection while Face ID-only is enabled requires system authentication. Face ID-only unlocking permits the system device-passcode fallback, without creating any app passcode. No database encryption changes.

Validation: 69 tests across 13 suites and typecheck passed. Tests cover Face ID-only settings and data gate, cancellation, independent removal, retained existing credentials, and background lock. Physical-device Face ID and system fallback require native device verification before release. Changes remain local and unsubmitted.
