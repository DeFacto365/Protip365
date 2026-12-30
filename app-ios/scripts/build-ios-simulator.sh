#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# Use the selected Xcode, or the existing installation on this Mac.
if ! xcodebuild -version >/dev/null 2>&1; then
  for candidate in /Applications/Xcode.app "$HOME/Downloads/Xcode.app"; do
    if [[ -d "$candidate/Contents/Developer" ]]; then
      export DEVELOPER_DIR="$candidate/Contents/Developer"
      break
    fi
  done
fi

node -e 'if (((v) => v[0] < 22 || (v[0] === 22 && v[1] < 13))(process.versions.node.split(".").map(Number))) throw new Error("Expo 57 requires Node 22.13 or newer")'
xcodebuild -version

# Generate from the Android 3.0 shared source and retained Apple identity.
npx expo prebuild --platform ios --no-install
(cd ios && pod install)
xcodebuild -workspace ios/ProTip365.xcworkspace -scheme ProTip365 \
  -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "${PROTIP_IOS_BUILD_DIR:-/tmp/protip-ios-android3-build}" \
  CODE_SIGN_IDENTITY=-
