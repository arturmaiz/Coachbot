# Adaptive coaching preview

Use Node 24, run `npm ci` and `npm run dev`, then open the root page.
Choose a goal and 2–4 gym days, review the plan and accept it.
Try “20 minutes”, “no equipment”, “lighter today” or “reset today”.
The next workout uses these changes until it is saved or the local date changes.
A weekly schedule change archives the previous active template. Start a new goal from Profile.

Finish workout records effort, duration, optional notes and optional individual sets.
History groups counts by local Monday and shows six weeks. Enable check-ins
in Profile to see a contextual prompt on the Coach screen. No background notifications.

The preview uses one localStorage record per browser origin. It has no login,
cloud backup, medical screening, payments or multi-user isolation. Clear the
record from Profile. The gym routines are templates, not clinical recommendations.

## Optional development integration

On a trusted local development machine only, set ANTHROPIC_API_KEY in the
server environment before starting Vite. COACH_MODEL optionally selects
a Messages API model. Enable Claude in Profile. Typed follow-ups can send the
goal, schedule, last five messages, last five workout summaries and new input
to Anthropic. The server restricts plan changes to supported commands.
Local rules remain available without a key. Production builds disable this
integration until authenticated access and quotas are implemented.

## Checks

Run `node src/lib/training.test.ts`, `npx tsc --noEmit`, `npm run lint` and
`npm run build`. In a fresh browser, save a workout, reload and check the
history and previous set values. Confirm the next session has its normal duration.
