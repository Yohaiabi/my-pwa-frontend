---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: ["src/components/Home.jsx","src/components/WorkoutPlanPage.jsx","src/components/ExerciseDetailsPage.jsx","src/components/Auth.jsx"]
---

# Surface brief: Chalk app (all screens)

Scope: the whole app UI (sign-in, plans list, plan screen, exercise edit, banners). Mode: Operate.
Audience and job: the owner between sets at the gym, iPhone in one hand; read the next weight/sets/reps at a glance, change a number in two taps. Secondary: portfolio reviewers.
Constraints: Hebrew and English with a switcher (full RTL in Hebrew); mixed-language user text; zoom disabled; Render cold start shows a waking state; no invented features or stats.

## Direction contract

THESIS: The app is built from the room you lift in. It refuses the category default of grey rounded cards with a blue button: the weight is cast like the numerals on an iron plate and the room's own materials carry the shell.

OWN-WORLD: Flecked rubber-floor charcoal ground (#16171A), brushed-steel header and bars (#2A2C30 to #34363B), steel grey secondary (#9AA0A8), chalk white figures (#EFEDE6), safety-yellow marking tape (#F2C230) for the primary action, the active row and focus. Barlow / Barlow Semi Condensed, Heebo for Hebrew. Numbers tabular, never grey.

STORY: Open the app, see your plans as a rack; tap one and every exercise shows its plate disc with the kg, sets x reps beside it, in your order; tap the disc row to adjust; add an exercise from the yellow bar at the bottom.

FIRST VIEWPORT: Plan screen on a 390x844 phone: steel header with back, plan name at 44px condensed, count line, language switch; a yellow 4px tape edge under the header; rows of index number, 64px cast-plate disc with the kg, name and sets x reps, drag grip; a fixed bottom bar with the add field and the yellow Add button.

FORM: Iron Room, position 4 on the grounded list; seed: seed:01f4aed0330074da. Raises: strict 01..N order index (Saville), fixed fields with a dash for empty (character catalog), one tabular numeral column (Crouwel), no grey data (Datamatics), plate ring weight encodes relative load (Labanotation).

Signature interaction: the plate disc. Its ring thickens with the load relative to the plan's heaviest lift; on the edit screen the weight is the big plate and +/- steppers load or unload 2.5 kg with a short spin of the disc.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
