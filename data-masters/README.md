# Data Masters — The Data Skills Adventure

A browser-first learning game for Excel, Google Sheets, SQL and Python. Made by Sahil Alam.

## Play
Open `index.html` through GitHub Pages. Player name, XP and mission progress are stored locally in the browser.

## Worlds
- Excel: formulas, SUM, AVERAGE, IF, XLOOKUP
- Google Sheets: SUMIF, COUNTIF, UNIQUE, SORT, ARRAYFORMULA
- SQL: SELECT, WHERE, GROUP BY, ORDER BY, LIMIT, aggregates
- Python: arithmetic, lists, loops, conditionals, dictionaries, functions

SQL runs locally using SQL.js. Python runs locally using Pyodide. Learner code is not sent to a server. This is a learning environment with sample data, not a production data-processing system.

## Publish
Enable GitHub Pages in repository Settings → Pages, choose Deploy from a branch → `main` → `/data-masters` is not a supported Pages folder. For a dedicated public game URL, publish this folder using a GitHub Actions Pages workflow or move its files to a dedicated repository root.
