# Sticks Helper: player app prototype

Consumer version for players and hockey parents (separate from the staff Stick Finder at the repo root).

- `index.html`: the built single-file app.
- `src/`: source. `python3 src/build.py` rebuilds `index.html` from `shell.html` (styles and layout), `engine.js` (stick data, parser and scoring, from the staff build), and `app0.js`, `app1.js`, `fr2.js`, `app2.js`, `app3.js` (app screens, EN/FR text).

Retailer-neutral: typical price bands only, no store inventory or prices. Data stays on the device (localStorage `shp1*`); receipt photos never leave it. No GPS: region is a country and province/state dropdown.
