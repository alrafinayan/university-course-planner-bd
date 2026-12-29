# University Course Planner BD

Plan a university semester in Bangladesh: courses with credits and expected grades on the 4.00 scale, semester GPA and CGPA forecast, target-CGPA grade needed, schedule clash and prerequisite warnings, a weekly routine, and JSON import/export.

**Live demo:** https://alrafinayan.github.io/university-course-planner-bd/

## Features
- Course planner with code, title, credit, expected grade (BD 4.00 scale: A+ 4.00 … F 0), day/time, teacher and prerequisite
- Expected semester GPA, CGPA forecast from completed credits/CGPA, and the semester GPA needed to hit a target CGPA
- Schedule clash detection and prerequisite warnings (missing vs taking in the same semester)
- Credit-load guidance (light / normal / heavy / overload)
- Weekly routine view (Saturday–Friday), course search, print plan
- JSON export/import; everything saved in localStorage

## How to run
Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

No build step and no dependencies. Data is saved in `localStorage`, so it
works offline and nothing leaves your browser. Use the export/import buttons
to back up or move your data as JSON/CSV where provided.

## Tests
Core logic lives in `logic.js` and is covered by automated tests:

```bash
node --test tests/logic.test.js
```

## Project structure
- `index.html` — page structure and views
- `styles.css` — responsive UI
- `logic.js` — pure, testable core logic (also used by the browser)
- `app.js` — UI wiring, storage, import/export
- `tests/logic.test.js` — Node test suite

## License
MIT — see [LICENSE](LICENSE).
