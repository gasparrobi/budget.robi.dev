---
name: Budget
description: Personal spending on soft glass cards over a grey, pink and blue light.
colors:
  ink: "#08080c"
  black: "#000000"
  muted: "#4f545d"
  soft: "#747982"
  backdrop: "#b3b9c1"
  screen-top: "#e0e2e4"
  screen-bottom: "#c9cdd5"
  screen-pink: "#cec6d2"
  screen-blue: "#bfccd6"
  indigo: "#635bdd"
  pink: "#e86a9b"
  green: "#66bd42"
  sky: "#4aaee0"
  other: "#9298a3"
  ok: "#0b5f3c"
  warn: "#704a00"
  danger: "#a3224a"
  danger-dark: "#7d1636"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "clamp(46px, 7.2vw, 104px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "clamp(34px, 4.6vw, 64px)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  view-title:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "38px"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  balance:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "52px"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.03em"
  amount:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 300
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 300
    lineHeight: 1.556
  body:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Outfit, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.429
rounded:
  panel: "28px"
  screen: "44px"
  full: "9999px"
spacing:
  panel-gap: "16px"
  panel-padding: "24px"
components:
  button-primary:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "rgb(255 255 255 / 0.7)"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  nav-item-current:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
    height: "46px"
  panel:
    backgroundColor: "rgb(255 255 255 / 0.4)"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-padding}"
---

# Design System: Budget

## Overview

**Creative North Star: "Glass in Soft Light"**

The style follows a reference picture the user supplied and asked to match exactly: three phone screens of a finance app on a blurred grey, pink and blue light. Everything sits on large rounded glass panels. Text is black or grey, set in one light geometric font. Strong colour appears only in data.

The app and the landing page share it. The landing page shows three phone screens made of the app's own cards with its own demo data.

## Colors

- **The light:** grey (`backdrop`) with a pink-violet glow at the lower left and a blue one at the right. It stays still while the page scrolls.
- **The screen:** the large surface that holds the app, from `screen-top` to `screen-bottom`, with faint pink and blue in its lower corners and a 2px white edge.
- **Glass:** white at 40%, with a white hairline inside. Never a shadow, never a blur filter.
- **Black** is for the one main action, the current navigation item and the data promise.
- **Indigo, Pink, Green, Sky:** the four largest categories, in that order, ranked over all the data. Every other category is `other`. They were checked together for colour-blind readers; change them only as a set. Indigo is also the colour of single-series charts and focus outlines.
- **`ok`, `warn`, `danger`:** status text, always with an icon or an arrow.
- **`muted`** is for small secondary text. **`soft`** is too light for small text; it is for the second line of headings and the "Ft" after large amounts.

## Typography

Outfit, one self-hosted variable font. Two habits carry the look:

- **Two-tone headings:** a first line in black at weight 400, a second line in light grey at weight 200.
- **Large amounts** at weight 300, with "Ft" in `soft`.

## Layout

From 1024px the app is one screen with a 20px margin, a sidebar and a 12-column grid. Below that the screen fills the phone and navigation is a floating black pill at the bottom. Panels sit 16px apart.

## Components

- **Balance card:** pink to sky along the bottom, with a darker strip. The white mark shows how much of the income has been spent.
- **Donut:** every second part reaches further out; the largest faces left and is hatched. On narrow cards it runs off the right edge, so the list beside it must carry every name, amount and share. Small categories fold into "Egyéb", with the full list one click away.
- **Trend chart:** a smooth thin line over a lavender fill, without gridlines. The large amount above it is the value at the chosen point (hover, touch or arrow keys). A table holds every value.
- **Limit line:** an 8px bar in the category's colour. The dark mark at 80% of the width is the limit; anything past it is `danger`.
- **Disc:** a 44px pale circle for icons, initials and icon buttons.
- **Category colours:** the four chart colours are given automatically. A user can choose those or four more (`COLORS` in `src/lib/colors.js`). All eight were checked together for colour-blind readers, so change them as a set.
- **Forecast on a limit:** the expected end of the month is the same colour at 30% behind the bar, with the amount written below. Forecast amounts carry "~" and are rounded to hundreds.
- **Transaction table:** sortable columns; on phones the date and category move under the partner. A selected row is tinted `indigo` at 10%. The black selection bar holds the bulk actions; on phones it covers the menu while something is selected. Every change shows a message with "Visszavonás". Partner rules open in a lighter panel above the table and say how many transactions a new rule would move. "Lista / Ismétlődő / Átvezetések / Kategóriák" pills switch between the table, the recurring payments, the own transfers and the categories, because the menu holds five items at most.
- **Hidden amounts:** the eye button replaces every amount with "••• Ft" in the page itself.

## Motion

One idea: **money finds its place.** Marks travel to their value; text and amounts are there from the start.

- **Landing page:** each mark plays once, when it is first seen. The balance mark runs to what was spent, the donut fans open, the trend line draws itself and the limit bars run up to their mark. Side by side, the three screens start 150ms apart.
- **App:** nothing plays on load. Marks move only when a value changes: bars, balance mark and donut in 400–500ms, a new period's chart in 500ms, the chosen point in 150ms. Re-sorted rows stand in their new place at once and give a 6px nudge from the side they came from. The menu mark fades in at the opened view in 150ms.
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)`; no bounce, no loops.
- **Reduced motion:** marks stand at their value at once. Colour changes stay.

## Do's and Don'ts

- **Do** use the shared cards on the landing page, so it never shows something the app does not have.
- **Do** keep demo figures labelled as demo data.
- **Do** write a name or value beside every coloured mark.
- **Don't** colour text in a category colour.
- **Don't** add shadows, heavy weights or strong colour outside data.
- **Don't** count amounts up, or make anyone wait for an animation to read a number.
- **Don't** add an AI coach or bank logos because the picture has them; the product does not.
