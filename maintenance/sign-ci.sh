#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${ANDROID_HOME:?}" "${PC_EXAM_STORE:?}" "${PC_EXAM_PASSWORD:?}"
w=$(mktemp -d)
trap 'rm -rf -- "$w"' EXIT
printf '%s' "$PC_EXAM_STORE" | base64 -d > "$w/game.p12"
unset PC_EXAM_STORE
export PC_EXAM_PASSWORD="$(printf '%s' "$PC_EXAM_PASSWORD" | tr -d '\r\n')"
t="$ANDROID_HOME/build-tools/34.0.0"
lib="$ANDROID_HOME/platforms/android-34/android.jar"
v=$(node -p "require('./package.json').version")
code=$(sed -nE 's/^\$versionCode = ([0-9]+)$/\1/p' android/build.ps1)
[[ $v =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && $code =~ ^[0-9]+$ ]]
mkdir -p "$w/assets" "$w/classes" release
cp index.html "$w/assets/"
"$t/aapt2" compile --dir android/res -o "$w/resources.zip"
"$t/aapt2" link -o "$w/app.apk" -I "$lib" --manifest android/AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 34 --version-code "$code" --version-name "$v" -A "$w/assets" "$w/resources.zip"
javac -encoding UTF-8 --release 8 -classpath "$lib" -d "$w/classes" android/src/com/xiaoxuhui/examexpress/MainActivity.java
jar cf "$w/classes.jar" -C "$w/classes" .
"$t/d8" --release --min-api 24 --lib "$lib" --output "$w" "$w/classes.jar"
jar uf "$w/app.apk" -C "$w" classes.dex
"$t/zipalign" -f 4 "$w/app.apk" "$w/aligned.apk"
apk="release/exam-express-$v.apk"
"$t/apksigner" sign --ks "$w/game.p12" --ks-key-alias exam-express --ks-pass env:PC_EXAM_PASSWORD --v4-signing-enabled false --out "$apk" "$w/aligned.apk"
unset PC_EXAM_PASSWORD
"$t/apksigner" verify --verbose --print-certs "$apk" > "$w/verification"
pin=$(tr -d '\r\n' < android/certificate.sha256)
test "$(sed -nE 's/^Signer #[0-9]+ certificate SHA-256 digest: //p' "$w/verification")" = "$pin"
"$t/zipalign" -c 4 "$apk"
"$t/aapt2" dump badging "$apk" > "$w/manifest"
grep -F "package: name='com.xiaoxuhui.examexpress' versionCode='$code' versionName='$v'" "$w/manifest"
test "$(grep '^uses-permission' "$w/manifest")" = "uses-permission: name='android.permission.INTERNET'"
test "$(unzip -Z1 "$apk" | grep '^assets/')" = 'assets/index.html'
unzip -p "$apk" assets/index.html | cmp - index.html
printf 'Verified signer %s\n' "$pin"
sha256sum index.html "$apk"
