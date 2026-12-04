# Known issues with a failing check (not run by `node e2e/voicechecks.js`)

These checks fail on purpose: each pins an issue the session chose not to fix blind. Run one with
`node e2e/unit.js e2e/review/known/<file>` (run from macrosnap/).

- `round6-teen-fast-echo.test.js`: the natural answer to a choice question that lists its numbers ("Which fast
  should I start: 13, 14 or 16 hours?" → "14 hours") is dropped once as the reply's own echo; saying it again works
  (it fails safe). Fixing it means loosening `isEcho`, which risks the app's own speech reaching the planner, and only
  the Pixel's speaker and mic can show how much echo there really is. Check on the device first.
- `round6-teen-undo-reason.test.js`: when the teen rule refuses an end-fast Undo, the app says "That changed since,
  so I left it." instead of the teen reason (a contract change: the Undo would have to return a sentence).
