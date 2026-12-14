# mind.glass · Flutter Web

Source for [mind.glass](https://mind.glass/), an interactive research gallery in [English](https://mind.glass/), [Русский](https://mind.glass/ru/) and [中文](https://mind.glass/zh/).

The gallery opens in HTML. After Flutter renders its first frame, the handoff script moves the existing gallery into a Flutter platform view. The visitor keeps the selected section and language.

## Build the complete site

Use Flutter 3.50.1 with Dart 3.14, Python 3.10 or later, Node.js, Git, and the WebP command-line encoder `cwebp`. On macOS, install the encoder with `brew install webp`.

Run from the root of a clean checkout in a POSIX shell.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r tool/requirements.txt
./tool/verify.sh --flutter
python3 tool/release_site.py content build/site
python3 -m http.server 8080 --bind 127.0.0.1 --directory build/site
```

Open [localhost:8080](http://127.0.0.1:8080/). The release script requires a new output directory. For another build, use a fresh name such as `build/site-2` in the last two commands.

## Project map

| Path | Purpose |
| --- | --- |
| `lib/`, `assets/`, `test/` | Flutter gallery, imagery and widget tests |
| `web/` | Flutter web entry point and article sources |
| `content/` | Public static pages and media used when assembling the complete website |
| `design/`, `locales/` | Interactive demos, illustrations, mobile layouts and translations |
| `tool/` | Assembly scripts, handoff logic and browser checks |

`flutter run -d chrome` runs the Flutter development entry point. Use the complete build above to check the localized pages, navigation and demos together. Gabi's hosted services and Cloudflare infrastructure run separately. The repository contains the website client only.

This snapshot is based on the website source revision `d5a083e`. No hosting credentials are required to build it.
