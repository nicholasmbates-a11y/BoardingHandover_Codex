# Boarding House Local Webpage Tool

Phase 7 local, offline-first boarding house duty tool for a UK independent school boarding house.

It is for informal boarding handover and day-to-day operations awareness. It is not a register, sign-in/sign-out system, formal safeguarding record, medical record, behaviour system of record, or parent communication archive.

## Files

- `index.html`
- `style.css`
- `app.js`
- `README.md`

The app uses plain HTML, CSS, and JavaScript only. There are no external libraries, external fonts, frameworks, cloud storage, API calls, or build tools.

## Run Locally

Open `index.html` directly in a browser.

You can also serve the folder locally if you prefer:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Implemented

- App shell with full navigation.
- Mobile-first responsive layout.
- Evening duty / dark mode.
- Current staff selector.
- Global Quick Add modal.
- Local browser storage using `localStorage`.
- Demo data load and clear controls.
- JSON backup export/import.
- Basic settings and backup reminder metadata.
- Pupil CRUD, search/filter, active/inactive status, profile pages, and CSV/spreadsheet paste import.
- Staff CRUD and active/inactive status.
- Handover note CRUD, priority wording, logged-elsewhere flag, visibility/sensitivity scaffolding, resolve/reopen, and create-follow-up action.
- Follow-up task CRUD, assignment, due date, priority, and status changes.
- Behaviour & Rewards CRUD with positive/concern entries, default/override points, optional linked follow-ups, and weekly/termly point totals.
- Achievements CRUD with optional reward point entry, shout-out flag, bulletin flag, and visibility/sensitivity fields.
- Maintenance / Operations CRUD with room/area list, status tracking, pupil links, and add-to-handover conversion.
- Contact Log CRUD with brief summaries, logged-elsewhere flag, and optional linked follow-ups.
- Pupil profile rollups for behaviour/rewards, achievements, contacts, maintenance, and points.
- Calendar / agenda CRUD with one-off, daily, weekly, fortnightly, and monthly recurrence.
- Manual staff duty rota CRUD with weekday, weekend, overnight, cover, and other duty types.
- A richer Home / Duty Dashboard with duty staff, today agenda items, priority handover, overdue and due follow-ups, birthdays, maintenance, backup reminders, and a daily briefing note.
- Collapsed staff-only dashboard panels for behaviour/rewards, repeated concerns, positive shout-outs, maintenance, contact summaries, backup reminders, and plain HTML/CSS analytics.
- Pupil profile rollups for linked calendar items and duty/follow-up context.
- Student View / Display page showing approved public display content only.
- Anonymous suggestion box with clear non-emergency wording and no tracking codes.
- Staff suggestion review inbox in Settings with categories, status changes, private review, and conversion actions.
- Display item CRUD with approval, public visibility, and expiry dates.
- Conversion from suggestions into maintenance items, staff-reviewed shout-outs/display items, calendar ideas, and published You Said / We Did updates.
- AI Drafting Prompts page with copy-only email/update and weekly bulletin prompt builders.
- Prompt source picker with sensitivity filtering, tick-box inclusion controls, date ranges, audience, tone, and pupil focus.
- Exports / Summaries page with print-friendly weekly staff summary and end-of-term pupil summary.
- Active term settings, backup/readiness checks, manual term archiving, and include-archived toggles for staff record lists.
- Phase 7 polish for keyboard focus, mobile layouts, print cleanup, and stale later-phase wording.

## Final QA Notes

Run through `ACCEPTANCE_TESTS.md` after meaningful edits. Pay particular attention to Student View privacy, JSON backup/import, archive behavior on a disposable dataset, mobile layout, dark mode, and print summaries.

## Data And Backups

Data is stored locally in this browser under `boardingHouseTool.v1`.

Use **Settings -> Backup / Import** or **Exports / Summaries -> Export JSON Backup** to download a backup. Browser local storage can be cleared by browser/device settings, so export backups regularly.

The JSON backup uses the full root state shape from the project data model, including future-phase arrays, so later phases can build on the same backup format.

## Phase 7 Notes

Points are calculated from dated behaviour/reward entries rather than reset manually. Negative entries do not create follow-ups unless staff tick the follow-up box.

Contact logs should stay as brief summaries only. Maintenance items use status rather than assigned-to ownership.

Calendar recurrence is deliberately simple: daily, weekly, fortnightly, and monthly agenda occurrences are expanded into the current agenda view, with an optional end date. Rota entries are manual and date-based only; the app does not assume a repeating staff pattern.

Analytics are staff-only dashboard summaries built with plain HTML/CSS. They are not shown in the Student View / Display.

The Student View / Display is intentionally separate from the staff dashboard. It only renders approved public display items and safe public positives, achievements, and calendar items that have not expired. Staff review anonymous suggestions in Settings before anything can be published.

AI drafting prompts are generated locally as copyable text only. The app does not call an AI API, send data, or store prompt history. Do-not-include items are excluded, check-before-including items require manual selection, and staff see a privacy reminder before copying.

## Privacy Boundary

Medical and dietary notes are brief awareness prompts and appear on pupil profiles only. Pupil lists show discreet flags instead of full details.

Default visibility is staff-only. Formal safeguarding, medical, serious behaviour, registers, sign-in/sign-out, and official communications should be recorded through the school's official systems.
