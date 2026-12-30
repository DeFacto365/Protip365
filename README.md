# ProTip365

ProTip365 tracks shifts, tips and earnings on device. The 3.0.2 release used two different Expo projects. Use the folder for your target platform, including its own lockfile, billing configuration and build scripts.

| Platform | Project | Release | Application ID |
| --- | --- | --- | --- |
| Android | [app](app/) | 3.0.2 (16) | `com.defacto365.protip365` |
| iOS | [app-ios](app-ios/) | 3.0.2 (5) | `com.protip365.monthly` |

## Development

Use Node.js 22.13 or later. From the relevant project directory, run `npm ci`, `npm run typecheck` and `npm test -- --runInBand`. Run `npm run android` in `app/` or `npm run ios` in `app-ios/` with the appropriate native toolchain. Generated native projects, dependencies and signing credentials stay outside Git. Check both projects when changing shared behavior.

## Release records

[3.0.2 baseline](Docs/releases/3.0.2/STATUS.md) records the verified versions and original checksums. Earlier handoffs and store drafts describe historical states. The previous archive is available in [Git history](https://github.com/DeFacto365/Protip365/tree/59b4f85/Archive).

[Website files](Docs/website-live/) and [store campaign assets](Docs/store-lifestyle/) are included for reference. The website has its own deployment branch.
