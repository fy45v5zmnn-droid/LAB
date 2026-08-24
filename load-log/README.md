# Load Log

A personal training and recovery dashboard. React + Vite + Tailwind + Recharts,
persisted in `localStorage`, deployable as a static site.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
npm run lint
```

## What's in it

| Page | What it does |
|---|---|
| **Aujourd'hui** | Recovery gauge, quick stats, the day's planned sessions, weekly load |
| **Plan** | The training block week by week — calendar grid + day detail |
| **Tendances** | Recovery and load over 7 / 14 / 30 days, with hover tooltips |
| **Activités** | Runs and rides pulled from Strava |

The training plan itself lives in `src/lib/plan.json` (the Semi de Lausanne
block) and is read-only. Everything you log — recovery, sleep, HRV, resting
HR, RPE, notes, session completion — is yours and lives in `localStorage`
under the `loadlog:v2:` prefix.

## Recovery score

Enter a score by hand and it's used as-is. Leave it blank and it's estimated
from HRV, resting HR and sleep, each compared against your own rolling 7-day
baseline, averaging whichever of the three are present. A partially filled
entry still produces a score; an empty one produces none rather than a
misleading zero.

## Strava

Strava's OAuth has no PKCE flow: turning the callback code into an access
token requires the app's `client_secret`, which must never ship in a browser
bundle. So the exchange is delegated to a small serverless function and the
browser only ever makes the read calls.

**With a serverless function** (Vercel picks up `api/` automatically):

| Where | Variable |
|---|---|
| Build | `VITE_STRAVA_CLIENT_ID` |
| Server | `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` |

Set your Strava app's *Authorization Callback Domain* to the deployed host,
then use **Connecter Strava** in the app.

**Without one** — pure static hosting, or just trying it out — use *Coller un
jeton* and paste an `access_token` from Strava's "My API Application" page.
It works immediately but expires after a few hours and can't self-refresh.

Set `VITE_STRAVA_TOKEN_ENDPOINT` if your function sits somewhere other than
`/api/strava/token`.

Two things worth knowing: tokens are kept in `localStorage`, so any XSS on the
page can read them — the usual trade-off for a backend-less personal app. And
Strava only covers activity data; recovery and anything subjective stay manual,
because Strava doesn't measure them.

## Deploying

The build is fully static. `npm run build` emits `dist/`.

- **Vercel / Netlify** — point at this directory; `api/strava/token.ts` deploys
  as a function on Vercel. On Netlify, move it to `netlify/functions/` or add a
  redirect.
- **A sub-path** (GitHub Pages and similar) — build with
  `VITE_BASE=/repo-name/ npm run build`.

## Layout

```
src/
  components/ui/       glass primitives — card, ring, tiles, sheet, states
  components/charts/   Recharts wrappers + shared axis/grid theme
  components/layout/   app shell and navigation
  pages/               one file per section
  features/entry/      the manual-entry panel
  features/strava/     OAuth + REST client
  lib/                 plan data, storage, derived metrics, app state
api/strava/token.ts    serverless code→token exchange
```

## Design system

Defined once in `src/index.css` as Tailwind theme tokens: a light neutral base
with a soft ambient wash behind the glass, a single blue→violet→pink gradient
used sparingly for accents, and `.glass` / `.glass-inset` / `.glass-lift`
surface classes. Chart series colours were checked for colour-blind separation
and contrast against the light surface; the aqua slot sits below 3:1, so every
use of it carries a visible text label rather than relying on colour alone.
Motion is 200–300 ms ease-out throughout and every animation is disabled under
`prefers-reduced-motion`.
