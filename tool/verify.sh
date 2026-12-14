#!/bin/sh
set -eu
PYTHON="${COLONY_PYTHON:-python3}"
"$PYTHON" tool/check.py
"$PYTHON" tool/papers.py
"$PYTHON" tool/chapters.py
"$PYTHON" tool/stage.py
git diff --exit-code -- web
node tool/test_preview.cjs build/preview
"$PYTHON" tool/audit.py build/preview
if [ "${1:-}" = "--flutter" ]; then
  flutter pub get
  flutter analyze
  flutter test
  flutter build web --release --no-web-resources-cdn
  "$PYTHON" tool/stage.py --flutter
  "$PYTHON" tool/audit.py build/candidate
fi
