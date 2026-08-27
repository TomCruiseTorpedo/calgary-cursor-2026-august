# Curb

Calgary parking as a **phone session**, not an account portal.

MyParking on Android sits at **1.9★**. People get forced to re-login at the curb, type a zone number with gloves on, preload **$25**, then forget to end the session and keep paying. Spouses cannot share a plate. The UI still feels like 2005 civic software.

**Curb** is the opposite: you are either parked, or you are not. The zone is inferred. The meter lives on one screen. Drive away and it stops.

Built with **[Cursor](https://cursor.com)** as the agentic coding harness.

## Live demo

| Surface | URL |
|---------|-----|
| Production | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/ |
| Idle (nearby zone) | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=idle |
| Live session | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=parked |
| Receipt | https://tomcruisetorpedo.github.io/calgary-cursor-2026-august/?state=ended |

Open on a phone, or use the desktop phone frame.

## How it was built

Built with **[Cursor](https://cursor.com)** as the agentic coding harness for the August 2026 Calgary Cursor meetup.

Prompt: *Choose a boring, everyday application format and reinvent it with a dramatically more engaging visual design, user experience, or functionality.*

## Summary for reviewers

| Criterion | How this project addresses it |
|-----------|--------------------------------|
| **Everyday pain point** | Paying for on-street parking in Calgary — MyParking / ParkPlus / Honk |
| **Reinvented format** | Parking is a living mobile session (map + meter), not a login/funds form |
| **Cursor fit** | Built in-session with Cursor; demo states are seeded for judges |
| **Working demo** | Phone UI: infer zone → Park → live ticker → End or drive away |
| **Quality** | Seeded states, household plates, geofence end, pay-per-minute (no $25 wallet) |

## What it does

1. Opens on a Calgary night map. You are already on 8 Avenue SW (Beltline).
2. Pick your car — including a household plate the official app refuses.
3. Tap **Park here**. No login. No zone code.
4. The phone becomes the meter: live time, live CAD, one **End session**.
5. **Drive away — meter stops** (geofence). Forget-to-end cannot drain the wallet.
6. Receipt: minutes used, $0 leftover.

## Judge checklist

1. Open `/` — phone frame, map pin, **Park here**.
2. Tap **Park here** — screen turns amber, ticker runs.
3. Tap **Drive away — meter stops** — pin leaves, receipt appears.
4. Open [`/?state=parked`](/?state=parked) and [`/?state=ended`](/?state=ended).
5. Switch **Civic / Outback** on idle — household plates.
6. Tap a farther pin — walk time + neighbourhood CTA, still one tap to park.

## Architecture

Zero-dependency mobile web app (`index.html` + `curb.css` + `curb.js`). ParkPlus-shaped demo data is in `curb.js`. No install, no backend.

## Verify locally

```bash
python3 -m http.server 3000
```

Then open [http://localhost:3000](http://localhost:3000).

## License

Apache License 2.0. See `LICENSE`.
