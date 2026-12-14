#!/bin/sh
set -eu
PYTHON="${COLONY_PYTHON:-python3}"
flutter build web --release --no-web-resources-cdn --no-wasm-dry-run
"$PYTHON" tool/stage.py --flutter
content=$(mktemp -d build/editorial.XXXXXXXX)
"$PYTHON" tool/release_site.py content "$content/site"
node tool/native.cjs "$content/site"
cp build/web/flutter_bootstrap.js build/web/flutter_service_worker.js build/web/main.dart.js build/native/
cp -R build/web/canvaskit build/native/
