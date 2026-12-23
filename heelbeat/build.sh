#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:?Set ANDROID_HOME}"
export PATH="$sdk/build-tools/34.0.0:$PATH"
platform="$sdk/platforms/android-34/android.jar"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/classes"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -d "$tmp/classes" Main.java
d8 --lib "$platform" --min-api 26 --output "$tmp" "$tmp"/classes/cn/heelbeat/game/*.class
aapt2 compile --dir res -o "$tmp/res.zip"
aapt2 link -I "$platform" --manifest AndroidManifest.xml -A assets -o "$tmp/raw.apk" "$tmp/res.zip"
zip -jq "$tmp/raw.apk" "$tmp/classes.dex"
zipalign -f 4 "$tmp/raw.apk" "$tmp/aligned.apk"
if [[ -z "${HEELBEAT_KEYSTORE:-}" ]]; then
  export PASS=$(openssl rand -hex 20)
  HEELBEAT_KEYSTORE="$tmp/test.p12"
  keytool -genkeypair -keystore "$HEELBEAT_KEYSTORE" -storepass:env PASS -alias heelbeat -keyalg RSA -keysize 2048 -validity 10000 -dname CN=HeelBeat
fi
apksigner sign --ks "$HEELBEAT_KEYSTORE" --ks-pass env:PASS --out HeelBeat.apk "$tmp/aligned.apk"
apksigner verify --verbose HeelBeat.apk
unzip -t HeelBeat.apk
sha256sum HeelBeat.apk > HeelBeat.apk.sha256
