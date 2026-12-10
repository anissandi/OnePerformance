# Translate EN progress

The work order covers ten batches. Status below reflects implementation, not a claim of complete translation.

| Batch | Status | Notes |
| --- | --- | --- |
| 1 — Foundation and shell | In progress | Added priority dictionary entries, corrected sidebar labels, and translated topbar and profile copy. Follow-up covered profile tenure, module details, KPI tooltips, and password modal messages. Remaining shell review and manual QA are pending. |
| 2–10 and remaining files | Not started | Dashboard, modules, approvals, settings, calibration, and remaining UI still require the work order audit. |

Verification of the initial changes: `npm run build` passed; the work-order scanner reported 3297 raw candidates, including dictionary entries and other non-UI strings. No duplicate dictionary keys were found. `npx tsc --noEmit --pretty false` reported an unrelated error in `src/app/data/mockEmployees.ts`: property `users` does not exist on the context type. Manual role and language QA has not yet been completed.

Follow-up: dictionary test and production build passed. The scanner reported 3300 raw candidates; new ID dictionary entries are included in that count.
