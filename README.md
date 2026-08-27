# Curb Your Meter

*Park your enthusiasm.*

I park in Calgary’s Beltline. The official **MyParking** app makes me re-login at the curb, type a zone number, preload **$25**, and keep paying if I forget to tap End. Spouses cannot share a plate. Android rates it **1.9★**.

**Curb Your Meter** reinvented that boring parking-payment format as one phone session: you are parked, or you are not. Zone inferred. Household plates. Pay per minute. Drive away and the meter stops.

![Live parking session — the meter is running](docs/screenshots/02-parked.png)

*Working output: live time, live CAD, max-stay ring, geofence end.*

Built with **[Cursor](https://cursor.com)** as the agentic coding harness.

## Live demo

| Surface | URL |
|---------|-----|
| **Production** | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/ |
| Idle / at the curb | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=idle |
| Live session | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=parked |
| Receipt | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=ended |

Repo: https://github.com/TomCruiseTorpedo/calgary-cursor-2026-august

## How it was built

Built with **[Cursor](https://cursor.com)** as the agentic coding harness for the August 2026 Calgary Cursor meetup.

Event prompt (verbatim): *Choose a boring, everyday application format and reinvent it with a dramatically more engaging visual design, user experience, or functionality.*

The format is on-street parking payment. The reinvent is the **session object** — night map, Apple Pay beat, living meter — not another account portal.

## Summary for reviewers

| Criterion | How this project addresses it |
|-----------|--------------------------------|
| **Everyday pain** | Calgary ParkPlus / MyParking: login wall, zone codes, $25 wallet, forget-to-end |
| **Visual / UX reinvent** | One phone surface: inferred zone, amber meter, live island, geofence stop |
| **Cursor fit** | Built in Cursor; seeded `?state=` routes so the loop is visible without an account |
| **Working demo** | Live GitHub Pages URL + screenshots of idle, parked, and receipt |
| **Completeness** | Idle → confirm pay → parked ticker → End or drive away → receipt |

## What it does

1. Opens on a Calgary night map. You are on 8 Avenue SW (Beltline). Pins show rates.
2. Pick **Civic** or **Outback** (household plates the official app refuses).
3. Tap **Park here** — Apple Pay / Face ID, no login, no zone code.
4. The phone *is* the meter: live duration, live CAD, 2h max ring, nudge before max.
5. **Drive away — meter stops** (geofence) or tap **End session**.
6. Receipt: minutes used, $0 leftover, **Find my car**, **Copy receipt**.

## Screenshots

Idle — inferred stall, household cars, one CTA:

![Idle: You're at the curb](docs/screenshots/01-idle.png)

Parked — live session (hero / working output):

![Parked: live meter](docs/screenshots/02-parked.png)

Receipt — meter stopped, car still on the map:

![Receipt: that's all you pay](docs/screenshots/03-ended.png)

## Judge checklist

1. Open https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/ — phone frame, **Park here**.
2. Tap **Park here** — Face ID confirm, then the live meter.
3. Tap **Drive away — meter stops** — pin leaves, receipt appears.
4. Open https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=parked — ticker + ring.
5. Open https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=ended — receipt + Find my car.
6. On idle, tap Kensington / 17th Avenue — walk time, still one tap to park.

## Architecture

Zero-dependency mobile web app: `index.html` + `curb.css` + `curb.js`. Demo zones in `curb.js`. No backend, no API keys. Apache 2.0.

## Verify locally

```bash
python3 -m http.server 3000
```

Open http://localhost:3000
