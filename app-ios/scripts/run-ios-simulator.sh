#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Build this checkout every time: never install an unrelated cached .app.
export PROTIP_IOS_BUILD_DIR="${PROTIP_IOS_BUILD_DIR:-/tmp/protip-ios-android3-build}"
bash scripts/build-ios-simulator.sh
if ! xcrun simctl list devices >/dev/null 2>&1; then
  for candidate in /Applications/Xcode.app "$HOME/Downloads/Xcode.app"; do
    if [[ -d "$candidate/Contents/Developer" ]]; then
      export DEVELOPER_DIR="$candidate/Contents/Developer"
      break
    fi
  done
fi

# Dedicated QA device; no erase, uninstall, or production-device operation.
device="${PROTIP_IOS_SIMULATOR_ID:-054D41A8-20E1-4569-9E4E-0648F539824A}"
xcrun simctl list devices available -j | python3 -c '
import json,sys
device=sys.argv[1]
matches=[d for ds in json.load(sys.stdin)["devices"].values() for d in ds if d["udid"] == device]
if not matches: sys.exit("QA simulator is unavailable. Set PROTIP_IOS_SIMULATOR_ID to an existing simulator UUID.")
print("Using QA simulator: " + matches[0]["name"])
' "$device"
if ! xcrun simctl list devices booted -j | python3 -c '
import json,sys
sys.exit(not any(d["udid"] == sys.argv[1] for ds in json.load(sys.stdin)["devices"].values() for d in ds))
' "$device"; then
  xcrun simctl boot "$device"
fi
xcrun simctl bootstatus "$device" -b
xcrun simctl install "$device" "$PROTIP_IOS_BUILD_DIR/Build/Products/Release-iphonesimulator/ProTip365.app"
xcrun simctl launch --terminate-running-process "$device" com.protip365.monthly
printf 'Running Android 3.0 shared source from %s\n' "$PWD"
