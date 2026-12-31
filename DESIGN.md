---
name: Azizam
description: A private AI website for a household, shown by what it makes.
colors:
  background: "#ffffff"
  ink: "#13242a"
  copper: "#b54820"
  copper-deep: "#8c3315"
  accent: "#a53f1c"
  muted: "#4c5e65"
  line: "#d9e1e4"
  soft: "#eff3f4"
  mark: "#c4532b"
  dark-background: "#0f1b20"
  dark-ink: "#e8eff1"
  dark-muted: "#a9bac0"
  dark-accent: "#f3a17d"
  dark-soft: "#1b2b31"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(40px, 4.6vw, 66px)"
    fontWeight: 750
    lineHeight: 1.02
    letterSpacing: "-0.028em"
  heading:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "clamp(31px, 3.2vw, 44px)"
    fontWeight: 750
  body:
    fontFamily: "Hanken Grotesk Variable, sans-serif"
    fontSize: "18px"
    lineHeight: 1.6
---

# Design System: Azizam

## Direction

A phone visitor should know in ten seconds what Azizam is, see it, and find the one way to start. The page has five parts and an ending: the promise beside the app, things Azizam made with the words that made them, accounts for the household, three steps of the set-up, the apps that can use it, and two labelled ways to install it, one for chat and one for everything.

The copper of the curl mark fills the header and hero. The install part sits on dark ink. Everything between is plain ground, so the pictures carry the colour. Copper also marks links and primary buttons; no other hue belongs to the site. The teal in the pictures is the app's own.

## Typography

Hanken Grotesk, the typeface of the app, for everything. It is self-hosted under the SIL Open Font License 1.1. Monospace is for commands and addresses only.

## Layout and interaction

The hero's headline runs across the page. Below it stand the copy with the install commands on the left and the app's Home page on the right, running off the right edge; on phones the picture follows the copy and the commands stay in the install part. "Install Azizam" is the one filled button and goes to the install part. "Code on GitHub" is the outlined one. Every other two-column part stacks at 899px and below, text first. Corners are 10 to 12px.

No labels above headings, no icons as decoration, no authored motion. The site follows the reader's light or dark setting, keyboard focus and reduced motion, and keeps 20px gutters at 390px. Contrast meets WCAG AA in both themes, and tap targets are at least 44px.

Audio uses the small player in `AudioChip.astro`; video uses the browser's own controls. Both work without JavaScript.

## Evidence

The pictures, video and speech on the home page come from the demo household in the public Azizam repository, whose manifest records the exact words and model of each. Their words are quoted in full. The views of the app are captures of that household: its people are fictional. No picture shows a real person, and nothing comes from anyone's own Library. No testimonials, counts, or invented costs and timings.
