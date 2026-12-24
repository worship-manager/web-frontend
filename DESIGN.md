---
name: Worship Manager website
colors:
  top: "#e6e9ef"
  library: "#ffffff"
  text: "#1a2033"
  quiet: "#586177"
  live: "#1c27b8"
  line: "#cdd3de"
typography:
  family: "Hanken Grotesk"
---

# Design

The site wears the desktop app's look, "Quiet blue". The rules come from
`../worship-manager/docs/redesign-plan.md`; tokens are in `src/styles/global.css`
under the app's own `--wm-*` names. When the app's tokens change, copy them here.

## Rules

1. Blue (`--wm-live`) only means an audience can see this now, always with the word
   "Live". Links, buttons, focus and selection are ink. The one large blue area, on the
   home page and the share image, is where that rule is explained.
2. Light and dark follow the visitor's system. Captures of the app come in both.
3. Show the app, not descriptions of it. Use real captures and no icon cards.
4. Sentence case. No small labels above headings. Say what a thing does.

## Type

Hanken Grotesk, served from `src/assets/fonts`. 400 text, 500 buttons, 600 headings.
Headings are tight (-0.028 to -0.04em) and left-aligned. Body is 17px, at most about 36rem wide.

## Layout

Bands alternate between `--wm-top` and `--wm-library`, as in the app. Content is at most
88rem wide. Corners: 4px pictures, 6px controls, 8 to 10px panels.

## Parts

- `service-demo.astro`: the home page's working service. Next changes the room and stream together.
- `ui/shot.astro`: a capture in light and dark, with an optional closer crop for phones.
- `formpage.astro` and `ui/field.astro`: every page that is one short form.
- `LegalLayout.astro`: privacy and terms, written in Markdown in `src/pages`.
- `.btn-primary`, `.btn-plain`; inside `.on-library`, plain buttons turn grey.

## Movement

Words and cameras cross-fade in 300ms, as in the app. Nothing moves until someone acts.
