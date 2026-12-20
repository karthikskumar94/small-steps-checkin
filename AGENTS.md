# Project guidance

- Keep the app dependency free and usable offline.
- Store entries only in browser localStorage; never add network calls or telemetry.
- Treat the app as a personal reflection aid, not a diagnostic or treatment tool.
- Keep check-in logic in `app.js` and cover it with Node's built-in test runner.
- Update README setup and privacy notes when behavior changes.
