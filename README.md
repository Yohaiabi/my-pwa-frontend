# Chalk

A workout tracker built for the gym floor: open it between sets, change a weight with one thumb, put the phone down.

**Live:** https://my-pwa-frontend.vercel.app

This repository is the web client (React). The API lives in [my-pwa-backend](https://github.com/Yohaiabi/my-pwa-backend) (Flask + PostgreSQL).

![Plans list, an open exercise in a plan, and the exercise screen](docs/screens-en.png)

## What it does

- **Plans and exercises.** Create workout plans, add exercises, and keep weight, sets, reps, notes and a video link for each one.
- **Fast edits between sets.** Tap an exercise to open it in place and change the numbers with large steppers. Changes save on their own.
- **kg or lb per exercise.** Each exercise keeps its own unit and shows the value in the other unit next to it, for gyms and home dumbbells that disagree.
- **Drag to reorder.** The order is saved to the server.
- **English and Hebrew.** Full right-to-left layout, with names in either language displayed correctly in both.
- **Installable.** Works as a PWA with its own icon and a standalone window.
- **Sign in** with email and password or with Google.

![The same screens in Hebrew, right to left](docs/screens-he.png)

## Stack

| Area | Choice |
| --- | --- |
| UI | React 19, React Router 7 |
| Build | Vite 7, `vite-plugin-pwa` |
| HTTP | Axios, one client in `src/api.js` |
| Drag and drop | dnd-kit |
| Auth | JWT from the API, `@react-oauth/google` for the Google button |
| Styling | Plain CSS with custom properties and logical properties (RTL), self-hosted Barlow and Heebo |
| Hosting | Vercel |

No UI kit and no CSS framework: the design system is small enough to own. It is described in [DESIGN.md](DESIGN.md), and the product intent in [PRODUCT.md](PRODUCT.md).

## A few decisions worth knowing

- **One API client.** `src/api.js` attaches the token, exposes small helpers per endpoint, and turns an expired or rejected token into a clean return to the login screen.
- **A sleeping server is a state, not an error.** The API runs on a free tier that sleeps when idle. The app pings a health endpoint on load, shows "server waking up" while it starts, and allows long timeouts for the first request.
- **Text direction follows the content.** The interface direction comes from the chosen language, while a plan or exercise name is isolated and takes the direction of its own text, so a Hebrew name inside the English interface (and the reverse) reads correctly.
- **Translations without a library.** A small context in `src/i18n.jsx` holds both dictionaries and a `t()` function, and remembers the choice.

## Run locally

Requires Node 20 or newer.

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev
```

| Variable | Meaning |
| --- | --- |
| `VITE_API_URL` | Base URL of the API. Without it, development uses `http://localhost:5000` and a production build uses the deployed API. |
| `VITE_GOOGLE_CLIENT_ID` | Optional. OAuth web client id. Without it the Google button is hidden. |

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Structure

```
src/
  api.js            API client and endpoint helpers
  i18n.jsx          languages, direction, t()
  App.jsx           routes, session and server state
  components/       screens: Auth, Home, WorkoutPlanPage, ExerciseDetailsPage
  ui/               shared pieces: plate, steppers, unit toggle, confirm dialog, formatting
  index.css         design tokens and shared styles
```
