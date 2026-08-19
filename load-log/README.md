# Load Log

A personal training and recovery dashboard. Tracks your plan, your daily
recovery, and the training load underneath both.

React + Vite · Tailwind CSS v4 · Recharts · localStorage · optional Strava sync.

---

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
npm run preview  # serve the production build
npm run lint
```

`vite dev` also serves the `/api` handlers (see `vite.config.js`), so the Strava
flow can be developed locally exactly as it behaves in production.

---

## What's in it

**Dashboard** — today's recovery as a gradient gauge, quick stats (sleep, HRV,
resting HR, session RPE) each compared to your own rolling average, this week's
load bar by bar, recent sessions, and the Strava connection.

**Plan** — a month calendar. Cells are colour-coded by training load, ringed on
today, and marked for completed vs planned. Click any day to see what happened
and to add a planned session.

**Trends** — recovery, load, volume and HRV over 14 / 30 / 90 days.

**Log day** — a slide-in panel (bottom sheet on phones) for recovery %, sleep,
HRV, resting HR, session RPE and notes, plus an optional manual session.

Everything is stored in `localStorage` under the `loadlog:` prefix. There is no
backend and no account — the data lives in the browser you enter it in, so a
phone and a laptop keep separate logs.

### How recovery is calculated

If you enter a recovery % it is used as-is. Otherwise it is derived from:

| Input | Weight | Direction |
|---|---|---|
| HRV vs your 14-day baseline | 45% | higher is better |
| Resting HR vs your 14-day baseline | 30% | lower is better |
| Sleep hours (8h = full) | 25% | higher is better |

A baseline needs at least 3 prior readings before it contributes, so the score
stays absent rather than confidently wrong in the first few days.

### How training load is calculated

Session load uses the session-RPE method (Foster): `RPE × duration in minutes`.
Sessions without an RPE fall back to a moderate 5 so imported Strava activities
still count for something.

The acute:chronic workload ratio is the last 7 days of load over the 28-day
average week. It is deliberately withheld until there are at least 14 days of
history — with two sessions logged the ratio produces alarming numbers off no
real signal.

---

## Strava setup

Activity data (distance, pace, duration, elevation) can sync from Strava.

> **Why a serverless function is involved.** Strava's OAuth requires
> `client_secret` on the token endpoint and does not support PKCE for public
> clients. Doing the exchange in browser JavaScript would publish that secret to
> anyone who opens devtools. The browser only ever sends the short-lived
> authorization code to `/api/strava/token`; the secret stays on the server.

### 1. Create the Strava application

Go to <https://www.strava.com/settings/api> and create an app.

Set **Authorization Callback Domain** to your deployed domain — the host only,
no scheme or path:

| Where | Value |
|---|---|
| Production | `your-app.vercel.app` |
| Local dev | `localhost` |

Note the **Client ID** and **Client Secret**.

### 2. Set the environment variables

```bash
STRAVA_CLIENT_ID=12345
STRAVA_CLIENT_SECRET=your_client_secret
```

- **Vercel** — Project → Settings → Environment Variables, then redeploy.
- **Netlify** — Site configuration → Environment variables, then redeploy.
- **Local** — put them in `.env` (already gitignored) and restart `npm run dev`.

Never commit the secret. `.env` is gitignored for this reason.

### 3. Connect

Open the app and press **Connect Strava** on the dashboard. Until the variables
are set, the card explains that it is not configured and manual entry keeps
working — nothing breaks.

The app requests `read,activity:read_all` and pulls the last 60 days on each
sync. Activities are keyed by their Strava id, so re-syncing updates rather than
duplicates them.

### What Strava does not cover

Strava has no notion of recovery, HRV, resting HR, sleep or how you felt. Those
stay manual — the entry panel is built around them.

---

## Deploying

The app is a static build plus two serverless functions.

**Vercel** — import the repo, set the root directory to `load-log`. `/api` is
picked up automatically. Framework preset: Vite.

**Netlify** — the included `netlify.toml` sets the build command, publish
directory and the `/api/*` redirect to the bundled functions.

Any static host works if you don't need Strava; without the functions the app
runs in manual-entry mode.

---

## Project layout

```
api/strava/          serverless functions (token exchange, config probe)
src/
  components/
    ui/              GlassCard, GradientRing, StatTile, Button, SlidePanel, Icon…
    layout/          Nav (top bar on desktop, bottom bar on phones)
    dashboard/       RecoveryHero, WeeklyLoad, QuickStats, RecentSessions
    plan/            PlanView (month calendar + day panel)
    trends/          TrendsView, ChartTooltip
    entry/           EntryPanel
    strava/          StravaCard
  lib/
    metrics.js       recovery, load, ACWR, formatting
    storage.js       localStorage-backed state shared across components
    useAppData.js    entries / activities / plan
    strava.js        OAuth + activity fetch and mapping
    date.js          ISO date helpers
  index.css          design tokens, glass + gradient system, motion
```

Recharts is loaded only when the Trends view opens, which keeps the dashboard
bundle at roughly a third of the full app.

## Design system

Defined as tokens at the top of `src/index.css`.

- **Ground** — a light neutral biased slightly toward the accent (`#f6f7fb`)
- **Accent** — one blue → violet → pink gradient, spent only on the recovery
  ring, the active nav item, primary buttons and chart strokes
- **Semantic** — green / amber / red, kept outside the gradient family so state
  never reads as decoration
- **Load ramp** — a five-step single-hue scale for calendar intensity
- **Surfaces** — `.glass` at 60% white with a 16px blur; `.glass-solid` for
  panels you read and type into
- **Motion** — 200–300ms ease-out, `translateY(-4px)` card lift, charts animate
  in, all of it disabled under `prefers-reduced-motion`
