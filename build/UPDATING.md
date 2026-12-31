# Updating the Stick Finder data

The live app is `index.html` in the repo root (GitHub Pages: https://denismaz.github.io/stick-guide/).
It is generated from the files in this folder. Never hand-edit `index.html`.

## Files
- `data.py`: research data.
  - `INV[brand]` rows: `(model, generation, status, tier, "S I J Y" sizes, price, Trio URL)`.
  - `TECH[brand]` rows: `(name, kick, taper, shaft, blade, notes)`.
  - Also holds `KICK`, `CURVES` and `SOURCES`.
- `tool.py`: builds the app.
  - `MAP` / `EXTRA`: INV model → TECH row.
  - `kick_cat()`: kick class.
  - `MAKER` / `RETAIL`: which models have verified specs.
  - `CX`: INV model → Trio product titles, used to look up curves.
  - Reads `tool_template3.html`, writes `/home/claude/out/stick-tool/index.html`.
- `flex.json`: Trio flex lists per size, keyed `"BRAND|base title"` → `{"S":[65,70,…],"I":[…],"J":[…],"Y":[…]}`. Built from `flex_raw.json` (Kvas Flex codes such as `77P28` = flex 77, curve P28; one Trio product page per flex).
- `curves.json`: Trio curve lists, keyed `"BRAND|Trio product title"` → `["P28","P92",…]`.
- `fit.js`: the Fit test (menu → Fit test). Questions are in `FITQ`, the answer logic in `fitCompute()`; `tool.py` inlines it at `/*FIT*/`. `fittest.py` tests the flow (must print `FAILS 0`).
- `apptest.py`, `apptest3.py`: Playwright tests. `apptest3.py` runs 14 parser cases, 400 random profiles against an independent `expected()`, and a UI flow. It must print `FAILS 0` and `JS errors []`.
- `build.py`: the PDF report (optional).

The scripts use absolute paths, so put this folder at `/home/claude/build` and create `/home/claude/out/stick-tool/`.

## Reading Trio (triohockey.ca)
- Category pages:
  - Senior: `/en-CA/sticks/hockey-sticks/senior-hockey-sticks`
  - Intermediate: `…/intermediate-hockey-sticks`
  - Junior: `…/junior-hockey-sticks`
  - Youth: `…/youth-hockey-sticks`
- Click "Show More" until the whole list is loaded. The listing API returns 400 if called directly.
- Product pages:
  - `var productDetailContext = {...}` holds `allVariants` (Kvas Flex such as `87P28`, plus Hands and Sku). Curves = the letters and digits after the flex number.
  - The features text is in `.product-specifications`.
- Store stock is per SKU via `/api/storeinventory/storesinventory`. Do NOT script it in bulk. The app says "check POS".

## Spec checks for new models
- Bauer.com is Shopify: `/products/<handle>.js`.
- CCM: use ccmhockey.com/en-se, because en_ca returns 500.
- Warrior, TRUE and Sherwood: Warrior.com and two or more major retailers.
- If a kick can't be confirmed, use class `unknown` ("Not verified"). Never guess.

## Release
1. Set `UPDATED` in `tool_template3.html` (e.g. "Dec 11") to today's date.
2. `python3 tool.py`
3. `python3 apptest3.py` and `python3 fittest.py`: both must print `FAILS 0`.
4. Copy `/home/claude/out/stick-tool/index.html` to the repo root.
5. Commit and push to `main`.
