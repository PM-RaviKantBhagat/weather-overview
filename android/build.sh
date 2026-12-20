#!/bin/sh
# Builds a signed APK with the plain SDK tools (no Gradle, no libraries).
set -e
cd "$(dirname "$0")"
SDK=/home/claude/android-sdk
BT=$SDK/build-tools/35.0.0
JAR=$SDK/platforms/android-35/android.jar
rm -rf build && mkdir -p build/flat build/gen build/classes build/dex

$BT/aapt2 compile --dir res -o build/flat
$BT/aapt2 link -o build/unsigned.apk -I $JAR --manifest AndroidManifest.xml \
  --java build/gen build/flat/*.flat
javac -source 11 -target 11 -classpath $JAR -d build/classes \
  $(find src build/gen -name '*.java')
$BT/d8 --release --min-api 24 --lib $JAR --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk

# One key for this app forever: updates must be signed with the same key.
if [ ! -f keystore/weather-overview.jks ]; then
  mkdir -p keystore
  PASS=$(head -c 18 /dev/urandom | base64 | tr -d '/+=')
  keytool -genkeypair -keystore keystore/weather-overview.jks -alias weatheroverview \
    -keyalg RSA -keysize 2048 -validity 10000 -storepass "$PASS" -keypass "$PASS" \
    -dname "CN=Ravi Kant Bhagat, O=Firstbeam Labs, L=Bengaluru, C=IN" 2>/dev/null
  printf 'Keystore: weather-overview.jks\nAlias: weatheroverview\nPassword (store and key): %s\n' "$PASS" > keystore/KEY-INFO.txt
fi
PASS=$(sed -n 's/^Password (store and key): //p' keystore/KEY-INFO.txt)
$BT/apksigner sign --ks keystore/weather-overview.jks --ks-key-alias weatheroverview \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out build/Weather-Overview.apk build/aligned.apk
$BT/apksigner verify build/Weather-Overview.apk && echo "OK: build/Weather-Overview.apk"
