#!/bin/sh
set -eu
PYTHON="${COLONY_PYTHON:-python3}"
"$PYTHON" tool/check.py
flutter pub get
flutter analyze
flutter test
if [ "${1:-}" = "--flutter" ]; then
  ./tool/build_native.sh
  node tool/check_native.cjs
fi
