# AGENTS.md

Curb Your Meter is a mobile-first Calgary parking session UI. Tagline: Park your enthusiasm. Zero npm dependencies.

## Routes

- `/` or `/?state=idle` — nearby-zone screen
- `/?state=parked` — seeded live session (~48 min elapsed)
- `/?state=ended` — seeded receipt (~47 min)

## File map

- `index.html` — phone shell + map SVG
- `curb.css` — night UI, phone chrome, full-bleed under 480px
- `curb.js` — phase machine (idle → starting → parked → leaving → ended)
- `LICENSE` / `NOTICE` — Apache 2.0

## Conventions

- Canadian English in UI copy.
- Exhaustive `switch` on phase with a default throw.
- No real payments, no ParkPlus API — visual/UX prototype.
- Keep `.cursor/` gitignored.

## Run

`python3 -m http.server 3000` — core loop must remain visible without an account.
