---
name: Budget
description: Personal spending drawn as metro lines that run to their monthly limits.
colors:
  action: "#0857b7"
  action-dark: "#06458f"
  route-green: "#08984a"
  route-blue: "#0067c8"
  route-red: "#e8262c"
  route-yellow: "#f8c808"
  route-other: "#98a1ad"
  ok: "#0b7038"
  warn: "#8f5200"
  danger: "#b3161b"
  danger-dark: "#8c0f13"
  ink: "#0a0b0f"
  muted: "#5b6573"
  line: "#e4e8ee"
  line-strong: "#848e9c"
  track: "#e4e8ee"
  ground: "#f5f7fa"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "min(6.05vw, 106.6px)"
    fontWeight: 800
    lineHeight: 0.98
    fontVariation: "'wdth' 92"
  headline:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "clamp(32px, 4.1vw, 58px)"
    fontWeight: 750
    lineHeight: 1.05
    fontVariation: "'wdth' 92"
  view-title:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.333
  title:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.556
  body:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Encode Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.429
rounded:
  bar: "4px"
  control: "8px"
  panel: "12px"
  full: "9999px"
spacing:
  control-gap: "8px"
  row: "12px"
  panel-gap: "20px"
  panel-padding: "24px"
  page: "32px"
  section-mobile: "80px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.action-dark}"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-quiet:
    textColor: "{colors.action}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.danger-dark}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "40px"
  panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel-padding}"
  nav-item:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  nav-item-current:
    textColor: "{colors.action}"
  demo-strip:
    backgroundColor: "{colors.route-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "12px 20px"
  limit-track:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.full}"
    height: "8px"
---

# Design System: Budget

## Overview

**Creative North Star: "The Metro Map of Your Money"**

Money moves along lines, and each line runs to a limit. The landing page draws this as a Budapest metro map: thick, flat lines with rounded bends, white stations with dark outlines, and a larger station where a monthly limit sits. The ground is white, the text is near-black, and the colours are plain and strong.

The app is a conventional finance app. It keeps the landing page's typeface, blue and category colours, but uses familiar panels, lists, forms and charts. The map appears there once, at working size, as the limit line. Persuasion belongs to the landing page; in the app, finding and changing numbers comes first.

Motion follows the money. On the landing page the four route lines run in once, the shortest first (640 to 910ms), and each limit station fills as its line arrives. Pointing at a line or its label, or tapping it, follows that line: the others drop to 20% opacity and its three stations unroll, 60ms apart, into small outlined pills with one demo purchase each (partner and amount, 260ms). In the app, bars travel from their old value to the new one and category rows slide to their new rank (400ms). Answers, confirmations and messages appear with a 200ms fade and a 4px drop; colour changes take 120 to 200ms. The curve is `cubic-bezier(0.16, 1, 0.3, 1)`, or `cubic-bezier(0.22, 1, 0.36, 1)` for the run-in. Focusing a label with the keyboard follows its line too. Nothing loops. With reduced motion nothing moves, but changes of colour and opacity still show.

**Key Characteristics:**
- One typeface, Encode Sans, served from the site itself
- Flat colour, with thick rounded lines and outlined stations on the landing page
- Four fixed category colours, and grey for every other category
- White panels with thin borders on a pale ground in the app
- Limit status given in words with an icon, never by colour alone

## Colors

Four strong route colours carry the categories; blue actions, near-black text and cool greys do the rest.

### Primary
- **Action Blue** (`action`): primary buttons, links, the current navigation item, focus outlines and native form accents. It darkens to **Deep Action Blue** (`action-dark`) on hover. A 10% tint marks the current navigation item, quiet button hover and the offer to recategorise.

### Secondary
- **Route Green, Blue, Red and Yellow** (`route-green`, `route-blue`, `route-red`, `route-yellow`): the largest, second, third and fourth spending categories, in that order.
- **Route Blue** is also the colour when only one thing is drawn: the steps line, monthly expense columns, daily running spend and goal progress.
- **Route Yellow** is also the ground for the data promise on the landing page and the demo strip in the app, always with ink text. It is the text selection colour too.

### Tertiary
- **Within Green** (`ok`), **Near Amber** (`warn`) and **Over Red** (`danger`): status text and icons. They are darker than the route colours so they can be read as text on white. Over Red also draws the overspend hatching and destructive buttons, which darken to `danger-dark`. Within Green also marks incoming amounts, beside a plus sign.

### Neutral
- **Ink** (`ink`): text, station outlines, landing outline buttons and FAQ rules.
- **Muted Slate** (`muted`): secondary text, dates, axis labels and placeholders.
- **Hairline** (`line`) and **Track** (`track`): panel borders, dividers and chart gridlines; the empty part of a limit or goal bar.
- **Strong Line** (`line-strong`): borders of inputs, outline buttons and the drop area.
- **Other Grey** (`route-other`): every category outside the four largest.
- **Pale Ground** (`ground`): the app background, and hover on white navigation.
- **White** (`white`): the landing page, panels, inputs and station centres.

### Named Rules
**The Four Lines Rule.** The four largest spending categories take green, blue, red, yellow, in that order. All others are grey. Rank comes from all counted transactions, never from the current month or filter, so a category looks the same in every view.

**The One Line, One Colour Rule.** A line keeps its colour from start to end. Lines in a bundle keep their order and never cross.

**The Two Blues Rule.** Action Blue is for things people can press. Route Blue is for lines and data.

## Typography

**Display Font:** Encode Sans (with system-ui, sans-serif)
**Body Font:** Encode Sans (with system-ui, sans-serif)

**Character:** Clear, sturdy signage lettering. One variable font, self-hosted as two files (Latin and Latin Extended, for Hungarian letters), covers every size. Weight and width separate the roles, not a second family.

### Hierarchy
- **Display** (800, 92% width, scales with the map up to 106.6px, line height 0.98): the landing headline. Below 1024px it is `clamp(38px, 12.4vw, 84px)` at line height 0.96.
- **Headline** (750, 92% width, 32 to 58px, line height 1.05): landing section headings, at most 18 characters wide.
- **View title** (700, 24px): the page heading in the app. Overview totals use the same size and weight, and grow to 30px from 1280px.
- **Title** (700, 18px): panel headings and FAQ questions. Landing step headings are 20px.
- **Body** (400, 16px, line height 1.5): running text. Landing introductions are 18px. Answers stop at 65 characters per line; short text beside headings stops at 40 to 56.
- **Label** (600, 14px): buttons, field labels, navigation and status. The same size at weight 400 is used for secondary text. Chart axes use 12px.

### Named Rules
**The Width Rule.** Text is set at normal width. Landing headings are set at 92% with `font-stretch`. App headings stay at normal width.

**The Steady Figures Rule.** Amounts in lists, tables, limits and charts use tabular figures. Columns of amounts align right.

## Layout

The first landing screen is one drawing. From 1024px, its lines, type and buttons all scale from one unit, `min(100vw, 1760px) / 1536`, so their positions stay related. Below 1024px the headline and actions stack above a simpler map with four straight columns.

Later landing sections sit in a centred container of up to 1360px with 20px side margins, and 80px vertical padding that grows to 112px from 1024px. Lines, the yellow band and the closing bundle may run to the screen edge; text may not. The three steps run sideways from 900px and downwards below that.

The app has a fixed 240px sidebar from 1024px. Below that, navigation moves to a bar fixed at the bottom. Panels sit 20px apart and use three columns from 1280px, with the main panel spanning two. Page side padding is 16, 24 and 32px as the screen grows. Panel padding is 20px, then 24px from 640px.

## Elevation & Depth

The system is flat. In the app, depth comes from white panels with a 1px border on the pale ground. On the landing page, it comes from white stations sitting on coloured lines. Panels and buttons have no shadows.

### Shadow Vocabulary
- **Chart tooltip** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): the chart tooltip, which floats over data.
- **Switch thumb** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): the thumb of the hide-amounts switch.

### Named Rules
**The Flat Panel Rule.** Panels are separated by border and ground, not by shadow. Only something that floats over content casts one.

## Shapes

Lines are thick and bend through round arcs, with no sharp corners. In the wide map the line is 25 units thick, with 13-unit stations and 22-unit limit stations. On small screens these are 13, 8 and 13.

Stations are white circles with an ink outline. A limit station on the map is larger and has a centre in its line's colour. The same circle marks the landing steps and holds the plus and minus signs in the FAQ.

Controls have gently rounded corners (8px) and panels softer ones (12px). The wide landing map scales its button corners with the drawing. Progress bars and the income label are fully rounded. Chart columns and category bars are square at the baseline and rounded (4px) at the value end.

## Components

### Buttons
Plain and compact in the app, larger on the landing page.
- **Shape:** gently rounded (8px), at least 40px high in the app. Landing buttons are larger: 44 to 60px outside the wide map, where they scale with the drawing instead.
- **Primary:** Action Blue with white semibold text; darkens on hover.
- **Outline:** white with a 1px Strong Line border that turns Ink on hover. On the landing page the border is 2px Ink and the fill turns pale on hover.
- **Quiet:** Action Blue text without a box; a 10% blue tint appears on hover.
- **Danger:** Over Red with white text, used to confirm a deletion. Deleting always asks once more, in place.
- **Focus / Disabled:** a 2px Action Blue outline, 2px away; disabled buttons drop to 50% opacity.

### Cards / Containers
- **Corner Style:** softly rounded (12px).
- **Background and border:** white with a 1px Hairline border.
- **Header:** an 18px bold title on the left, with an optional quiet button or select on the right.
- **Lists inside:** rows are split by hairlines, not by nested cards.
- **Demo strip:** Route Yellow with ink text and an ink upload button. It says that the numbers are made up, and stays above every app view except Adatok while demo data is open.

### Inputs / Fields
- **Style:** white, 1px Strong Line border, 8px corners, at least 40px high, 14px text (16px below 640px, because iOS zooms in on smaller fields). The label sits above in semibold.
- **Focus:** the border and ring turn Action Blue.
- **Error:** a sentence in Over Red below the form says what to enter.
- **Category select in a row:** the border appears only on hover or focus, and a 10px dot shows the category colour.
- **Drop area:** a 2px dashed Strong Line border that turns Action Blue on hover, focus or drag.

### Navigation
- **Landing:** wordmark, two text links and one primary button. Links underline on hover.
- **App:** five items with outline icons and names. The current item has Action Blue text on a 10% blue tint. The sidebar places the icon beside the name; the bottom bar places it above.

### Route Map
The landing page's signature. Four lines enter from the left edge as one bundle under the income label, bend down and fan into four columns. Each column has three stations and ends at a limit station, with the category and limit written below. The drawing is decorative for assistive technology; the category names and limits are a real list.

### Limit Line
The map at working size, used in the app and in the landing demo. An 8px line in the category colour travels along a grey track towards a 20px station at 80% of the width.
- **Within** (below 90% of the limit): green tick icon and "Kereten belül".
- **Near** (90% to 100%): amber warning icon and "Közel a kerethez".
- **Over** (above 100%): red alert icon and "Keret felett". A red and white hatched section continues past the station, at least 18px wide and up to the end of the track.
- **Figures:** spent, limit and percentage on the left; what is left or overspent on the right.

### Charts
- **Time chart:** 360px high with thin horizontal gridlines. Expenses are Route Blue columns up to 24px wide; income is a 2px dark line ending in a dot. Within one month, running spend is a Route Blue line over a 10% fill, with the previous month in grey. There is a legend above, a tooltip on hover, touch or arrow keys, and a table of the same data below.
- **Category chart:** ranked 16px bars on one scale, each with its name, amount and share. The Four Lines Rule sets the colours.
- **Goal progress:** an 8px Route Blue bar without a station, because a goal is not a limit.

### Hidden Amounts
"Összegek elrejtése" sits in the header of every app view, and the choice is remembered. Displayed amounts become "••• Ft" in the page itself, not a blur over the real number, and chart axes lose their values. Names, percentages and the shapes of charts stay.

## Do's and Don'ts

### Do:
- **Do** take category colours from the shared colour function, so the same category matches in every view.
- **Do** give every limit status an icon and words as well as a colour.
- **Do** show overspending as a hatched section past the station, leaving the category line in its own colour.
- **Do** show every displayed amount through the shared amount component, so hiding amounts covers it.
- **Do** write a name or value beside each coloured line, bar or dot. Yellow and grey are too faint on white to carry meaning alone.
- **Do** keep demo figures labelled as demo data.
- **Do** make the page complete without motion.

### Don't:
- **Don't** change a line's colour partway along or let lines cross.
- **Don't** give a fifth category a new colour; it is grey.
- **Don't** rank category colours by the current month or filter.
- **Don't** use the bright route colours for text. Use the darker status colours or ink.
- **Don't** bring the large route map into the app; the limit line is its working form.
- **Don't** add entrance animations beyond the landing page's run-in. Other motion must explain a change the user made.
- **Don't** add shadows to panels or buttons.
