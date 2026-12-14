# mind.glass · Flutter Web

This branch is a local Flutter Web preview of the multilingual research gallery. Flutter renders the covers, demos, research chapters, diagrams, sketchbook and replay controls. Each public URL starts with a static HTML document for first paint and indexing. Its markup and styles are removed on the first Flutter frame. The production site is managed separately.

## Build and preview

Use Flutter 3.50.1, Dart 3.14, Python 3.10+, Node 22+, Git and the WebP command-line encoder cwebp. On macOS install the encoder with Homebrew.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r tool/requirements.txt
npm install --no-save --no-package-lock playwright
npx playwright install chromium
./tool/verify.sh --flutter
node tool/serve_native.cjs
```

Open [the English gallery](http://127.0.0.1:19384/), [Russian gallery](http://127.0.0.1:19384/ru/) or [Chinese gallery](http://127.0.0.1:19384/zh/). The server binds to loopback. Run the operator tests from a second shell.

```sh
node tool/native_operator.cjs
node tool/native_extra.cjs
```

Set WK to a Playwright WebKit executable to repeat the navigation checks in WebKit. The extra tests use synthetic Source 2 metadata and a mocked OpenDota response. Local previews do not send Colony messages. The hosted Gabi account, download, live service and Colony endpoints operate separately.

## Project map

- lib/main.dart handles navigation, layouts, deep links and portraits.
- lib/labs.dart contains the mirror, six demos and match replay controls for the demo timeline.
- lib/reader.dart and lib/workshop.dart render articles, diagrams, the workshop, notes and Gabi review.
- lib/replay.dart decodes match IDs from bounded replay metadata. Replay files stay on the device.
- tool/build_native.sh assembles the complete site in build/native. Only that directory contains the full app with its content and SEO pages. The intermediate Flutter output in build/web lacks the editorial data.
- tool/native.cjs compiles the original editorial sources and localized illustrations at build time. The old gallery scripts are only build inputs.
- assets/Oswald.ttf and assets/MindSC.ttf are Oswald and a subset of Noto Sans SC from Google Fonts. See the accompanying OFL licenses. Regenerate the subset when adding Chinese text.

The operator tests exercise representative paths. They do not establish pixel parity or cover every animation, real match, or hosted service.
