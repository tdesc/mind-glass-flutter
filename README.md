# mind.glass · Flutter Web

[English](https://mind.glass/) · [Русский](https://mind.glass/ru/) · [中文](https://mind.glass/zh/)

How does an AI agent notice a mistake and change its next move? Explore that question through six interactive demos, an animated eight-stage mirror and the [research notebook](https://mind.glass/frontiers.html).

[![The Thought gallery and the eight-stage digital mirror on mind.glass](docs/gallery.png)](https://mind.glass/)

## Colony · When the reply never came

[Read in Russian](docs/colony/README.md) · [Русский PDF](docs/colony/Colony-RU.pdf) · [English PDF](docs/colony/Colony-EN.pdf) · [25-game scorecard](docs/colony/arc25.csv)

A missing reply, a jammed pump and two agents that counted from the wrong end. Valentin Kalinin traces the path from ARC-AGI-2 grids to interactive worlds, the Rust Neocortex and mentors that can hand work to a colleague.

[![Frog waits at the harbour with an unanswered letter](docs/colony/images/harbor.webp)](docs/colony/)

### Try three decisions

Two reports cite the same message. A customer taps twice, then buys another coffee. The agent restarts with a missing reply. The updated Colony, Glass Factory and Glass Mind readers let you change the next decision and inspect its consequences. These are local teaching examples. The technical paper remains available at its original 73 anchors in each language.

The native build adds `/story.html`, `/ru/story.html` and `/zh/story.html`. Run `node tool/offline_book.cjs` after `./tool/verify.sh --flutter` to make English and Russian single-file HTML editions in `build/`. Open the files directly. The story, artwork and all nine choices work offline without JavaScript. External links to source material and full demos require connectivity.

To test the reader in a running local preview, use `NOTES=1 node tool/native_operator.cjs`. The normal operator run includes these checks.

## Glass Factory · First Landing

[Open the workshop](https://mind.glass/#first-landing) · [Русский](https://mind.glass/ru/#first-landing) · [中文](https://mind.glass/zh/#first-landing)

Choose a shell for PIP and watch the crew build a Martian outpost. When two players see different repair results, inspect the log or retry the command. The seven-stage simulation is based on Colony Land. Crew actions and test results are simulated locally.

[![The crew assembling a Martian outpost with PIP](docs/widgets/first-landing.jpg)](https://mind.glass/#first-landing)

[Landing widget](lib/landing.dart) · [Animated workshop painter](lib/mars.dart)

## Glass Factory · From idea to launch

[Run the simulation](https://mind.glass/#demo-factory) · [Русский](https://mind.glass/ru/#demo-factory) · [中文](https://mind.glass/zh/#demo-factory) · [Widget gallery](#flutter-widget-gallery)

Pick a café, cinema or florist. Nova turns the idea into a brief. Follow the animated assembly line through a prototype and build, then watch a double tap create two records. The release stops until you add an order ID check and run the test again.

After **Release demo**, confirm the same order twice and check the counter. Create a second order to see it increase. The test and the finished app use the same [OrderDesk](lib/factory.dart) logic with separate in-memory stores. No order, payment or deployment leaves your browser.

Use **Pause** or **Next step** to control the animation. With reduced motion enabled, the simulation advances manually. The [duplicate order lab](https://mind.glass/?duplicates=1#demo-factory) lets you compare batches with and without deduplication.

## Try the demos

| Demo | What to try |
| --- | --- |
| [Thought](https://mind.glass/#demo-thought) | Check whether the bus has already passed your stop. |
| [Colony](https://mind.glass/#demo-colony) | Give Nova's teams the same missing reply and compare their decisions with and without memory. |
| [Glass Factory](https://mind.glass/#demo-factory) | Turn an idea into a working demo and test duplicate submissions. |
| [Gabi](https://mind.glass/#demo-gabi) | Replay four coaching cues or [review a public Dota 2 match](https://mind.glass/gabi.html#review). |
| [Glass Mind](https://mind.glass/#demo-glass-mind) | Change the evidence and trace the decision through eight stages. |
| [Memory and rules](https://mind.glass/#demo-maker) | Compare similarity matching with an explicit order ID check. |

## How the site loads

Each public URL serves static HTML for first paint and indexing. When Flutter draws its first frame, the startup script removes that markup and its styles. Dart widgets handle navigation, language switching, animation and interaction. The build compiles the multilingual editorial sources into `native.json`.

The [production source snapshot](https://github.com/tdesc/mind-glass-flutter/tree/a912196cf4c1a80066243fc33738cad102d43b7d) includes the compact iPhone layout. The repository contains the web client. The Colony API, Gabi Live, account services and Mac installer are hosted separately.

## Build and run locally

The build was tested with Flutter 3.50.1, Dart 3.14, Python 3.10+, Node.js 22+ and the WebP encoder `cwebp`. On macOS, install the encoder with `brew install webp`.

```sh
git clone https://github.com/tdesc/mind-glass-flutter.git
cd mind-glass-flutter
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r tool/requirements.txt
npm install --no-save --no-package-lock playwright
npx playwright install chromium
./tool/verify.sh --flutter
node tool/serve_native.cjs
```

Open [English](http://127.0.0.1:19384/), [Russian](http://127.0.0.1:19384/ru/) or [Chinese](http://127.0.0.1:19384/zh/) on the local server. It listens on loopback only.

**Serve `build/native/` for the complete site.** Flutter's intermediate `build/web/` output lacks the compiled editorial data and localized HTML pages. Run `./tool/build_native.sh` to rebuild after editing.

[Publish the Colony edition through the existing Cloudflare project (RU)](docs/colony/PUBLISH-RU.md)

## Verify the site

The verification script runs static analysis, Flutter tests, the release build and checks for 59 pages and their local links. With the local server running, use a second terminal in the repository to exercise the UI.

```sh
node tool/native_operator.cjs
node tool/check_motion.cjs
node tool/factory_check.cjs
node tool/factory_motion.cjs
node tool/native_extra.cjs
```

- The operator check opens the pages and exercises all six demos. Set `WK` to a Playwright WebKit executable to repeat it in WebKit.
- The motion check compares frames for each mirror phase.
- The extra checks cover NeoCortex, drawing and Undo, mana alerts and a synthetic replay with a mocked OpenDota response.
- To query a real public match through the UI, run `node tool/live_review.cjs`. This requires network access. The browser reads the match ID locally from a selected replay and sends only the ID to OpenDota when you request a review.

## Source guide

| Path | Contents |
| --- | --- |
| [lib/main.dart](lib/main.dart) | Routes, responsive covers, languages and navigation |
| [lib/labs.dart](lib/labs.dart) and [lib/motion.dart](lib/motion.dart) | Interactive demos and animated mirror drawings |
| [lib/reader.dart](lib/reader.dart) and [lib/workshop.dart](lib/workshop.dart) | Chapters, diagrams, sketchbook and Gabi review |
| [lib/factory.dart](lib/factory.dart) | Animated production line, acceptance check and interactive product |
| [lib/editorial.dart](lib/editorial.dart) | Research cover and source links |
| [lib/replay.dart](lib/replay.dart) | Bounded Source 2 metadata reader |
| [tool/native.cjs](tool/native.cjs) | Build-time conversion of HTML sources into Flutter data and static first-paint pages |
| [assets](assets/) | Artwork, Oswald and a Noto Sans SC subset |

Font licenses are included for [Oswald](assets/OFL.txt) and [Noto Sans SC](assets/Noto-OFL.txt). Regenerate the Chinese font subset when adding new characters.

## Flutter widget gallery

Select a screenshot to open the live example. The links below each image open its Dart source.

| Glass Factory | Digital mirror | Evidence cycle |
| :---: | :---: | :---: |
| [![Glass Factory](docs/widgets/factory.jpg)](https://mind.glass/#demo-factory) | [![Digital mirror](docs/widgets/mirror.jpg)](https://mind.glass/#thought) | [![Evidence cycle](docs/widgets/mind.jpg)](https://mind.glass/#demo-glass-mind) |
| [FactoryRun](lib/factory.dart) · [Live](https://mind.glass/#demo-factory) | [Mirror](lib/labs.dart) · [Live](https://mind.glass/#thought) | [Diagram](lib/motion.dart) · [Live](https://mind.glass/#demo-glass-mind) |

| Bus stop | Nova’s teams | Memory & rules |
| :---: | :---: | :---: |
| [![Bus stop](docs/widgets/thought.jpg)](https://mind.glass/#demo-thought) | [![Nova’s teams](docs/widgets/colony.jpg)](https://mind.glass/#demo-colony) | [![Memory & rules](docs/widgets/maker.jpg)](https://mind.glass/#demo-maker) |
| [Lab.thought](lib/labs.dart) · [Live](https://mind.glass/#demo-thought) | [Lab.colony](lib/labs.dart) · [Live](https://mind.glass/#demo-colony) | [Lab.maker](lib/labs.dart) · [Live](https://mind.glass/#demo-maker) |

| Frontiers | Research map | Light switches |
| :---: | :---: | :---: |
| [![Frontiers](docs/widgets/research.jpg)](https://mind.glass/frontiers.html) | [![Research map](docs/widgets/atlas.jpg)](https://mind.glass/frontiers.html#atlas) | [![Light switches](docs/widgets/neo.jpg)](https://mind.glass/frontiers.html#neocortex) |
| [frontCover](lib/editorial.dart) · [Live](https://mind.glass/frontiers.html) | [ResearchLink](lib/editorial.dart) · [Live](https://mind.glass/frontiers.html#atlas) | [Neo](lib/reader.dart) · [Live](https://mind.glass/frontiers.html#neocortex) |

| Match cues | Replay review | Notebook |
| :---: | :---: | :---: |
| [![Match cues](docs/widgets/gabi.jpg)](https://mind.glass/#demo-gabi) | [![Replay review](docs/widgets/review.jpg)](https://mind.glass/gabi.html#review) | [![Notebook](docs/widgets/notebook.jpg)](https://mind.glass/workshop.html#inside) |
| [Coach](lib/labs.dart) · [Live](https://mind.glass/#demo-gabi) | [Review](lib/reader.dart) · [Live](https://mind.glass/gabi.html#review) | [Board](lib/workshop.dart) · [Live](https://mind.glass/workshop.html#inside) |

To refresh the gallery, run `node tool/widget_gallery.cjs` with the local server running. The screenshots use a 390 × 760 viewport.
