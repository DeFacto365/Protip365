# ProTip365 3.0.2

On December 30, 2026, App Store Connect showed iOS 3.0.2 build 5 as Ready for Distribution. Google Play Console showed Android 3.0.2 version code 16 at 100% production rollout. The store identifiers match these source snapshots. The distributed binaries were not rebuilt or compared byte for byte.

| Source directory | Original Git tree | Release manifest | Tests passed |
| --- | --- | --- | --- |
| app | c015d5f6d7b9c1e4116641a0153a9ed4c021ee5f | [Android](android-sha256.json) | 100 |
| app-ios | 8a170343ffe60c63ec878f8a52bfa3bec35dd156 | [iOS](ios-sha256.json) | 109 |

Both original projects used the path prefix `app/`. For the iOS manifest, replace that prefix with `app-ios/` when checking files. All 52 Android and 56 iOS manifest entries matched at baseline. Both projects passed TypeScript checks after a clean dependency install.

[Localized release notes](release-notes.json)
