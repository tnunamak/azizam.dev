---
name: Azizam
description: A self-hosted gateway for the AI people already use.
colors:
  background: "#f6f4ec"
  ink: "#202d29"
  primary: "#155b50"
  accent: "#155b50"
  muted: "#58635d"
  line: "#d8ddd3"
  soft: "#e9e9de"
  on-primary: "#ffffff"
  code-background: "#182b25"
  code-ink: "#e5eee5"
  code-line: "#394b42"
  code-muted: "#afbcb2"
  code-hover: "#20332a"
  overlay: "rgb(5 15 18 / .6)"
  mark: "#c4532b"
  dark-background: "#14221e"
  dark-ink: "#ecede2"
  dark-muted: "#afbcb2"
  dark-line: "#394b42"
  dark-accent: "#69d8c7"
  dark-soft: "#20332a"
  dark-code: "#0c1813"
  dark-mark: "#f08a5d"
typography:
  display:
    fontFamily: "Newsreader Variable, serif"
    fontSize: "clamp(44px, 5vw, 68px)"
    fontWeight: 430
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "Newsreader Variable, serif"
    fontSize: "40px"
    fontWeight: 430
    lineHeight: "44px"
  body:
    fontFamily: "DM Sans Variable, sans-serif"
    fontSize: "18px"
    lineHeight: 1.6
  caption:
    fontFamily: "DM Sans Variable, sans-serif"
    fontSize: "14px"
  utility:
    steps: [12, 13, 14, 15, 16, 17, 18, 19, 20]
spacing:
  container-desktop: "calc(100% - 96px)"
  container-mobile: "calc(100% - 40px)"
  measure: "65ch"
---

# Design System: Azizam

## Direction

The landing page follows a warm editorial register. The product is its evidence. The hero sets the promise on the left and what Azizam is on the right, with a full-width view of the Library under both; most of that view shows in a 1440×900 first screen. Below it come one real exchange with two clips to play, the apps it works with, the People page, the three steps of a request, the Usage page, a developer request and the limits. A chapter opens with its claim on the left and the explanation on the right, or puts the text beside a view of the app. No small label sits above a heading outside the hero. Borders appear only around real artifacts: the views of the app, the clips, the chat reply and the code panel. Prose stays open on the page. Artifacts use 6px corners; landing controls and inline code use 4px. Documentation components keep their own radii: 8px for search controls and code/table panels, 6px for the search panel and code-copy control, and 12px for pager links.

## Typography

Newsreader Variable carries the display promise and the homepage section headings. DM Sans Variable handles navigation, body text, captions, and controls. Both are self-hosted under SIL Open Font License 1.1. The serif hero keeps its responsive scale. Homepage section headings use 40px type with 44px line height, and 32px with 36px on phones. Body text remains 18px. Paragraphs stay near 65 characters per line. Smaller utility sizes serve navigation, labels, captions, and code.

## Colour

Light surfaces use the warm paper palette: background `#f6f4ec`, ink `#202d29`, muted text `#58635d`, lines `#d8ddd3`, soft fills `#e9e9de`, and green `#155b50` for primary actions and links. The copper curl `#c4532b` is the accent colour: it marks the logo and nothing else on the page. Orange does not decorate text, links, or controls. Dark mode uses a deep green-black background `#14221e`, pale ink `#ecede2`, and a mint accent `#69d8c7`; the dark copper curl is `#f08a5d`.

This reverses the cool app palette (`#f3f6f6` background, `#0a6676` accent) that replaced this warm palette after commit ac6b591 (2026-10-06).

## Layout and interaction

The header lists Examples, Docs, and API, and has no button: the page has one primary action, the setup guide in the hero, with "API guides" beside it. The footer links to the product, Docs, API, and Security; their text stays 24px apart. Each link keeps a 44px minimum hit area with 12px inline padding and matching negative margins, so the hit area fills the flex gap without changing visible spacing. The first link text aligns with the content edge. The three steps of a request are three equal columns with a green rule on top, and one column at 720px and below. The setup section has one short paragraph and a link to `/docs/start/install/`, with no homepage commands.

Audio uses a custom compact player: a round play button, a title, an SVG waveform built from real peaks in `src/data/audio-peaks.json`, and the duration and model. The native `<audio>` element does the playing; with JavaScript its native controls are removed. Without JavaScript the native controls stay.

The site respects system light and dark preferences, keyboard focus, reduced motion, and a 390px viewport with 20px side gutters. At widths of 899px and below every two-column part stacks, with the text first, and at 639px and below the views of the app use the phone layout. There is no authored motion on the landing page. Contrast must meet WCAG AA in both themes.

## Evidence

The two clips and the chat exchange are real Azizam output with the date they were made. The views of the app (`public/images/app/`) are captures of the seeded demo household in the gateway repository: its people are fictional and its pictures were made through Azizam. Each view has a light, a dark and a phone version, taken at double resolution, and the page says it is a demo household. No receipt numbers appear on the landing page; the docs explain receipts. No testimonials, counts, live statuses, or invented costs and timings are used as proof.
