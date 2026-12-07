---
name: Chalk
description: A strength training notebook built from the room you lift in, with every working weight one glance away.
colors:
  tape: "#f2c230"
  tape-press: "#dcae1f"
  tape-ink: "#17150c"
  chalk: "#efede6"
  steel-text: "#a4a9b1"
  ground: "#16171a"
  ground-raised: "#1e1f23"
  steel-900: "#24262a"
  steel-800: "#2a2c30"
  steel-700: "#34363b"
  steel-600: "#45484e"
  line: "#2b2d32"
  line-strong: "#3d4046"
  danger: "#ff7a70"
  danger-ground: "#3a1f1e"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Heebo Variable, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow Semi Condensed, Heebo Variable, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Barlow, Heebo Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Barlow, Heebo Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.4
  body-sm:
    fontFamily: "Barlow, Heebo Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  label:
    fontFamily: "Barlow, Heebo Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  button:
    fontFamily: "Barlow Semi Condensed, Heebo Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    letterSpacing: "0.04em"
  numeral:
    fontFamily: "Barlow Semi Condensed, Heebo Variable, system-ui, sans-serif"
    fontSize: "1.4375rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  base: "10px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "20px"
  s6: "24px"
  s8: "32px"
  s10: "40px"
  tap: "48px"
  column: "480px"
components:
  button-primary:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.tape-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.base}"
    padding: "0 20px"
    height: "52px"
  button-primary-active:
    backgroundColor: "{colors.tape-press}"
    textColor: "{colors.tape-ink}"
  button-primary-disabled:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.steel-text}"
  button-steel:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.chalk}"
    typography: "{typography.button}"
    rounded: "{rounded.base}"
    padding: "0 20px"
    height: "52px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.steel-text}"
    rounded: "{rounded.base}"
    padding: "0 12px"
    height: "40px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.danger}"
    typography: "{typography.button}"
    rounded: "{rounded.base}"
    padding: "0 20px"
    height: "52px"
  button-danger-sheet:
    backgroundColor: "{colors.danger-ground}"
    textColor: "{colors.danger}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.steel-text}"
    rounded: "{rounded.base}"
    size: "{spacing.tap}"
  icon-button-active:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.chalk}"
  field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.base}"
    padding: "0 16px"
    height: "52px"
  plate:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.chalk}"
    typography: "{typography.numeral}"
    size: "64px"
  plate-large:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.chalk}"
    size: "184px"
  stepper:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.base}"
    height: "{spacing.tap}"
  segmented-switch:
    backgroundColor: "{colors.steel-900}"
    textColor: "{colors.steel-text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px"
  segmented-switch-selected:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    height: "34px"
  header-bar:
    backgroundColor: "{colors.steel-700}"
    textColor: "{colors.chalk}"
    typography: "{typography.display}"
    padding: "12px 20px 16px"
  dock:
    backgroundColor: "{colors.ground-raised}"
    textColor: "{colors.chalk}"
    padding: "12px 20px 16px"
  confirm-sheet:
    backgroundColor: "{colors.steel-800}"
    textColor: "{colors.chalk}"
    typography: "{typography.title}"
    padding: "24px 20px 20px"
    width: "480px"
  toast-error:
    backgroundColor: "{colors.danger-ground}"
    textColor: "#ffd2cd"
    typography: "{typography.body-sm}"
    rounded: "{rounded.base}"
    padding: "12px 16px"
---

# Design System: Chalk

## Overview

**Creative North Star: "The Iron Room"**

Chalk is built from the room you lift in. The page is rubber gym flooring, the header and bars are brushed steel, the figures are chalk white, and one strip of safety-yellow marking tape carries the primary action, the open row and focus. The working weight is stamped on a round plate seen head-on, and that plate is the one signature object of the whole app.

The system is dark only, dense in the lists and generous in the controls. It is made for one hand between sets: tap targets are 48px or larger, the number you need next is the largest and brightest thing in its row, and every data figure is chalk white, never grey. Hebrew and English are equals, so the layout is written with logical properties and flips completely for right-to-left.

Materials are drawn flat. Plates have a ring and a groove and nothing else: no fake emboss, no specular gradient. Depth exists only where something truly sits above something else (the sticky header, the dock, a dragged row, a toast, a sheet).

**Key Characteristics:**
- One dark world: flecked charcoal ground, steel bars, chalk figures, one yellow tape.
- The plate disc carries the weight; its ring thickens with load relative to the plan's heaviest lift.
- A single phone-width column (480px maximum), with a sticky steel header above and a sticky dock below.
- Strict two-digit order index (01, 02, ...) on every list; empty numbers show an en dash, never a blank.
- Numbers are tabular, condensed, heavy and always left-to-right, even inside Hebrew.
- Full RTL: logical properties throughout, directional icons mirror, Hebrew labels carry no tracking.

## Colors

A near-neutral charcoal and steel palette with chalk white for content and exactly one saturated colour, safety yellow.

### Primary
- **Marking Tape Yellow** (`tape`): the 4px tape edge under every header, the primary button, the focus outline, the ring and index of the open exercise row, the text caret, the selection highlight and the pulsing dot of the waking banner.
- **Pressed Tape** (`tape-press`): the primary button while pressed.
- **Tape Ink** (`tape-ink`): text and icons on yellow.

### Neutral
- **Chalk White** (`chalk`): all content text and every number. Also the fill of the selected segment in the language and unit switches.
- **Steel Grey Text** (`steel-text`): secondary words only: labels, counts, hints, back links, idle icons, the unit under a plate figure.
- **Rubber Floor** (`ground`): the page, with a 1px fleck dot every 7px (`rgb(46 48 53 / 0.6)`). Also the well of inputs and steppers.
- **Raised Floor** (`ground-raised`): the dock, the open exercise row, and fields on the sign-in and exercise screens.
- **Steel 900** (`steel-900`): the track of the segmented switches.
- **Steel 800** (`steel-800`): plate faces, steel buttons, the confirm sheet, a dragged row, the offline card.
- **Steel 700** (`steel-700`): the top of the header gradient (700 to 800, top to bottom), the waking banner, pressed stepper buttons.
- **Steel 600** (`steel-600`): the idle plate ring, drag grips, chevrons, the scrollbar thumb.
- **Line** (`line`): row dividers. **Strong Line** (`line-strong`): borders of fields, steppers, steel buttons, the dock and the sheet.

### Tertiary
- **Signal Red** (`danger`): text and icons of destructive actions and inline field errors.
- **Red Ground** (`danger-ground`): the background of error messages and of the destructive button inside the confirm sheet.

A few literals live outside the token list and are used as written in the stylesheet: the plate groove (#1b1c1f), the red border of danger buttons and error messages (#6b3532), light red error text (#ffd2cd), placeholder grey (#8d929b), and the green success message set (#1c3027 ground, #2f5a45 border, #c8f0d8 text).

### Named Rules
**The One Tape Rule.** Yellow is the only saturated accent. It marks one thing at a time per region: the header edge, the single primary action in the dock, the open row, or focus. It is never used for decoration or for body text.

**The No Grey Data Rule.** Weights, sets, reps and names are always chalk white. Steel grey is for the words around the data, never for the data.

**The Plate Ring Rule.** The open row is marked by turning its plate ring and its index yellow on a raised ground. It never gets a second tape rule, a side stripe or a coloured border.

## Typography

**Display Font:** Barlow Semi Condensed, weights 700 and 800 (with Heebo Variable, then system-ui)
**Body Font:** Barlow, weights 500, 600 and 700 (with Heebo Variable, then system-ui)
**Hebrew:** Heebo Variable, Hebrew subset only, reached through the font stack because Barlow has no Hebrew glyphs

All three families are self-hosted. Barlow loads its Latin subset; Heebo is limited to the Hebrew range by `unicode-range`.

**Character:** Industrial and legible. The condensed heavy face reads like numerals cast into iron; the regular width face keeps names and notes calm beside it.

### Hierarchy
- **Display** (800, 2.75rem, line-height 1.05, 0.01em): the screen title in the steel header (plan name, exercise name, "Plans"). The sign-in wordmark uses the same face at 3.5rem.
- **Headline** (800 or 700, 1.75rem, line-height 1.15): plan names in the plans list, empty-state and offline headings.
- **Title** (700, 1.25rem, line-height 1.2 to 1.35, Barlow): exercise names, the question in the confirm sheet.
- **Body** (500, 1.0625rem, line-height 1.4): default text. Field text is 600.
- **Body small** (600 to 700, 0.9375rem): header meta line, messages, notes, the approximate other-unit line.
- **Label** (700, 0.8125rem, 0.08em, uppercase in Latin): stepper and form field labels, switch segments (0.04em), the unit under a plate (0.14em).
- **Button** (800, 1.0625rem, 0.04em, uppercase in Latin, Barlow Semi Condensed).
- **Numeral** (800, Barlow Semi Condensed, tabular): plate figures at 36% of the plate diameter (28% when longer than four characters), 3.25rem on the big plate, 1.25rem inside steppers.

### Named Rules
**The Cast Numeral Rule.** Every number is tabular, set left-to-right and isolated from the surrounding direction, so a weight reads the same in English and in Hebrew.

**The No Hebrew Tracking Rule.** Letter-spacing and uppercase are Latin habits. Under Hebrew, buttons, labels, switch segments and the plate unit are set with letter-spacing 0.

**The Start Edge Rule.** Names of any script align to the interface start edge (left in English, right in Hebrew). A name is isolated so its own letters order correctly, but it never jumps to the other side of the row. Free text typed by the user (notes, new names) detects its own direction.

## Layout

One column, mobile first. Each screen is a flex column at most 480px wide and at least the full dynamic viewport tall, centred on wider screens. From 520px up the column gains 1px side lines and a slightly darker ground so it reads as a device-width sheet on desktop. There is no second layout.

Every screen has the same three bands: a sticky steel header (tool row at 44px minimum, then the display title, then an optional meta line), a scrolling body, and a sticky dock at the bottom that holds the one place to add or save. Header and dock respect the safe-area insets.

Spacing is a 4px scale (4, 8, 12, 16, 20, 24, 32, 40). The horizontal gutter is 20px (24px on sign-in). Lists are edge-to-edge rows separated by 1px lines, not cards: plan rows are at least 76px tall, exercise rows at least 88px. An exercise row is a fixed grid of index (26px), plate (64px) and text, followed by a 48px drag grip. The quick editor opens inside the row: weight stepper across the full width with the unit line under it, then sets and reps side by side.

Direction is driven by `lang` and `dir` on the root element. Padding, margins and insets use logical properties. Back chevron and log-out icons mirror in RTL. Plates, steppers, the big weight control, the two switches and the wordmark stay left-to-right in both languages.

### Named Rules
**The Dock Rule.** Adding and saving happen in the dock at the bottom of the screen, under the thumb. The primary yellow button appears there and once on the sign-in form, nowhere else.

**The 48 Rule.** Anything pressed mid-set is at least 48px in both directions: icon buttons, stepper buttons, the drag grip. Primary controls and fields are 52px tall; the big weight steppers are 64px.

## Elevation & Depth

Hybrid, and structural only. Surfaces are flat and separated by tone and 1px lines. Dark soft shadows appear only under things that sit above the scroll or the page. Nothing glows, and no shadow is used to make a control look embossed.

### Shadow Vocabulary
- **Header** (`0 6px 18px rgb(0 0 0 / 0.35)`): the sticky steel bar over the list.
- **Dock** (`0 -8px 20px rgb(0 0 0 / 0.3)`): the sticky bottom bar, cast upward.
- **Round stepper** (`0 2px 3px rgb(0 0 0 / 0.45)`): the two 64px weight buttons on the exercise screen.
- **Toast** (`0 10px 24px rgb(0 0 0 / 0.5)`) and **waking banner** (`0 10px 28px rgb(0 0 0 / 0.5)`): floating messages above the dock.
- **Dragged row** (`0 14px 30px rgb(0 0 0 / 0.55)`): an exercise row while it is being reordered.
- **Offline card** (`0 18px 40px rgb(0 0 0 / 0.55)`): over a scrim of `rgb(12 13 15 / 0.86)`. The confirm sheet uses a scrim of `rgb(12 13 15 / 0.72)` and no shadow.

### Named Rules
**The Flat Plate Rule.** Plates are drawn with inset rings only: a load ring in steel (or tape when open or focused) and a 4px to 6px dark groove inside it. No gradient highlight, no bevel, no drop shadow on a plate.

## Shapes

Three shapes, each with one meaning. Circles are plates and the things that load them: the plate disc, the big plate, the round weight steppers, the waking dot. Soft rectangles (10px radius) are controls and messages: buttons, fields, steppers, icon buttons, notes, toasts. Pills (999px) are the two-segment switches only.

Structural bands have square corners and full width: the header, the dock, list rows, the confirm sheet. Borders are 1px; the only thicker line in the system is the 4px yellow tape under the header.

Icons are one family: 24px grid, 2px round strokes, `currentColor`, no fills. The app mark is a plate seen head-on, opened into a C, with a yellow tape tab in the gap. Source drawings are `public/icon.svg`, `public/icon-maskable.svg` and `public/favicon.svg`; the PNG icons in `public/` (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`) are rendered from those SVGs with sharp.

## Components

### Buttons
Blunt and stamped: heavy condensed capitals on a solid block.
- **Shape:** soft rectangle (10px), 52px tall, 20px side padding, 1px border slot.
- **Primary:** tape yellow with tape ink text. Pressed: darker tape and a 1px downward nudge. Disabled: turns to steel 800 with a strong line border and steel grey text at full opacity, so a disabled dock button still reads as a button.
- **Steel:** steel 800 with strong line border and chalk text. Used for secondary actions (create account, reset, video, edit, cancel).
- **Quiet:** transparent, steel grey text, 40px tall, small text. Used for "clear all" in the header meta line and "delete all plans".
- **Danger:** transparent with a red border and red text; filled with red ground inside the confirm sheet.
- **Icon button:** 48px square, transparent, steel grey icon. Pressed: steel 800 with chalk icon; the delete variant presses to red ground with a red icon.
- **Focus:** 2px tape outline, 2px offset, on everything that does not define its own focus.

### The Plate (signature)
A circle of steel 800 with the weight stamped in the middle and the unit under it in small steel grey capitals.
- **Sizes:** 64px in exercise rows, 96px in empty states, 184px as the editable plate on the exercise screen.
- **Load ring:** the ring is 1px to 6px wide at 64px, scaled with the plate, in proportion to this lift's weight against the heaviest lift in the plan (compared in kg). A glance down the list shows which lifts are the heavy ones.
- **States:** idle ring is steel 600. In the open row the ring is tape. On the big plate the 10px ring turns tape while the weight is being typed.
- **Empty:** shows an en dash instead of 0.
- **Big plate motion:** a ring of faint cast ribs turns 22.5 degrees per step (0.45s, ease-out) when weight goes on or comes off. The ribs are flat 10% white marks, not a highlight.

### Steppers
A recessed well (ground fill, strong line border, 10px radius) with a 48px minus, a centred heavy numeral and a 48px plus, under a small uppercase label. Always left-to-right. The numeral can be typed directly; focus draws a 2px tape underline inside the well. Empty shows an en dash. Weight steps 2.5 kg or 5 lb; sets and reps step 1. Buttons dim to 35% at their limits.

### Unit and Language Switches
One pill component with two fixed segments on a steel 900 track. The selected segment is chalk with ground-coloured text. The language switch names each language in its own script (EN, עב). The unit switch (kg, lb) belongs to one exercise: each exercise stores its own unit, switching keeps the typed number, and the same load in the other unit is shown beside the switch as an approximate line (for example "≈ 9.1 kg"). That line is steel grey because it is a derived hint, not the stored figure.

### Inputs / Fields
- **Style:** 52px tall, 10px radius, strong line border, ground fill (raised ground on sign-in and exercise screens), 600 weight text. Notes grow with their content from 120px to 40% of the viewport.
- **Focus:** the border turns tape with a 1px tape ring; no outline.
- **Disabled:** 55% opacity. **Error:** a red line of small text under the field.

### Lists
- **Plan row:** two-digit index in steel grey, plan name in the headline face, a forward chevron, then a 48px delete icon button.
- **Exercise row:** two-digit index, plate, name over "sets × reps" (chalk numerals, steel grey caption), drag grip. Tapping the row opens the quick editor below it with a 0.28s top-down reveal; the row takes the raised ground and its plate ring and index turn tape. Changes save on their own and a small "Saving" or "Saved" note appears at the top end of the editor.
- **Loading:** 88px rows divided by the same 1px lines, with a slow steel sweep.
- **Empty:** a 96px plate, a headline and one sentence that points at the dock.

### Navigation
The steel header: a 700 to 800 vertical gradient, sticky, closed by the 4px tape edge. Top row holds the back link (chevron plus parent name, steel grey, truncates) and the tools (language switch, log out). The title sits under it in the display face and wraps in balance. There is no tab bar and no menu; the app is three levels deep and the back link is the only way up.

### Confirm Sheet
Every destructive action (delete a plan, delete all, remove an exercise, clear all, reset) asks through an in-app bottom sheet, never a browser dialog. It is a native modal dialog pinned to the bottom of the column: steel 800, square corners, a strong line on top, the question in the title face aligned to the start edge, and two equal buttons, steel "Cancel" and red-ground danger with the action's own name. It rises 24px with a fade in 0.24s. Escape or a tap on the scrim cancels.

### Messages
- **Error toast:** action errors appear as a red-ground message fixed 92px above the bottom edge, just above the dock, at most 440px wide, with the toast shadow.
- **Inline messages:** red (error), green (success) and steel (info) blocks with a 1px border and 10px radius, used inside the sign-in form and for load failures.
- **Waking banner:** a steel 700 card above the dock with a pulsing tape dot while the server wakes.
- **Offline:** a full-screen scrim with a centred steel card.

Motion is short and physical (0.1s to 0.45s, `cubic-bezier(0.16, 1, 0.3, 1)`), and all of it collapses under reduced motion.

## Do's and Don'ts

### Do:
- **Do** put the working weight on a plate and keep it the largest figure in its row.
- **Do** keep all data chalk white and use steel grey only for the words around it.
- **Do** mark the open row with a tape plate ring and a tape index on raised ground.
- **Do** draw plates flat: inset ring, dark groove, steel face.
- **Do** store and show each exercise in its own unit, with the other unit as an approximate line beside the switch.
- **Do** align names of any script to the interface start edge, and wrap them in direction isolation.
- **Do** keep numbers, steppers, plates and switches left-to-right in Hebrew, and mirror only directional icons.
- **Do** set Hebrew labels and buttons with letter-spacing 0.
- **Do** ask before anything destructive with the bottom confirm sheet, and name the action on its button.
- **Do** show action errors as a toast above the dock.
- **Do** show an en dash for an empty number.
- **Do** keep mid-set targets at 48px or more and use logical properties for all spacing.

### Don't:
- **Don't** add a second accent colour or use tape yellow for decoration.
- **Don't** give plates an emboss, a bevel, a specular gradient or a drop shadow.
- **Don't** mark the open or active row with a second tape rule, a side stripe or a coloured border.
- **Don't** set a weight, a set count or a rep count in grey.
- **Don't** use browser `alert` or `confirm` dialogs.
- **Don't** apply letter-spacing or uppercase styling to Hebrew text.
- **Don't** let a name flip to the opposite edge because its script differs from the interface language.
- **Don't** wrap list rows in rounded cards; rows are full-width and divided by 1px lines.
- **Don't** convert a stored weight when the unit is switched; the number stays as typed.
- **Don't** add a light theme; the system declares a dark colour scheme only.
