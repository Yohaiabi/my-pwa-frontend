# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
One primary user: the owner, lifting in a commercial gym. The app is open on an iPhone (Chrome or installed as a PWA) between sets: one hand, sweaty or chalked fingers, glance-length attention, gym lighting that ranges from bright fluorescent to dim. The job is "what weight/sets/reps do I do next on this exercise, and update it if I just went heavier". Planning (creating plans, adding exercises, reordering) happens on the same phone, often at the gym too.

Secondary audience: recruiters and engineers looking at the project as a portfolio piece, on desktop or mobile.

## Product Purpose
A personal strength-training notebook. The user keeps workout plans (e.g. "FBW", "Push"), each an ordered list of exercises with the current sets, reps, working weight (kg), an optional video link and free-text notes. Success: at the gym the next number is visible in one glance and can be changed in a couple of taps, and the app is always there (installable, survives the free-tier server waking up).

## Positioning
Not a social fitness app and not a logging-every-set tracker (yet): it is the one card you would otherwise keep in your notes app, made fast and reliable. Removing an exercise and adding it back restores its previous numbers and notes ("remembered history").

## Operating Context
- Used mid-workout, between sets, in 30-90 second rest windows.
- Backend on Render free tier: first request after idle can take 30-60 s; the app shows a waking state and an offline state.
- Notes and names are mixed Hebrew/English; text direction is auto-detected per field.
- Pinch and double-tap zoom are disabled on purpose.

## Capabilities and Constraints
- Sign in with Google, or email + password (register/login).
- Plans: create, list, delete one, delete all.
- Exercises in a plan: add by name (newest first by default), drag to reorder, expand to see sets/reps/weight, edit page (sets, reps, weight kg up to 999.99, video URL, notes), delete (soft), clear all.
- Session lasts 7 days; expired session returns to login with a notice.
- Stack: React 19 + Vite + react-router, axios, @dnd-kit, vite-plugin-pwa, deployed on Vercel. Flask API on Render, Postgres on Neon.
- Not built yet (do not show as existing): workout history/logging, charts, rest timer, offline data cache. Each exercise keeps its own unit (kg or lb) and shows the other as an approximate line.

## Brand Commitments
- Name: **Chalk** (chosen 2026-12-07, replaces "LiftLog"). The idea: the chalk you rub on your hands right before a lift.
- Interface language: Hebrew and English with a user-facing switcher; Hebrew is fully right-to-left.

## Evidence on Hand
Real data only from the owner's own account (3 plans, ~30 exercises). No users, testimonials, metrics or store listings exist; do not invent them.

## Product Principles
1. The next number first: weight, sets and reps are the most legible thing on screen.
2. Two taps to change a number mid-set.
3. Never look broken while the server wakes: always say what is happening.
4. Hebrew and English are equals.
5. Portfolio-grade craft: every state (empty, loading, error, offline) is designed.

## Accessibility & Inclusion
Large touch targets for one-handed, sweaty-finger use; strong contrast for glance reading under variable gym lighting; full RTL support.
