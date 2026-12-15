import { createFileRoute, Link } from '@tanstack/react-router'
import { AppShell } from '#/components/AppShell'
import { dateKey, week } from '#/lib/training'
import { useTraining } from '#/lib/useTraining'

export const Route = createFileRoute('/history')({ component: History })
function History() {
  const { state, error, ready } = useTraining()
  if (!ready) return null
  const trend = Array.from({ length: 6 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) - 7 * (5 - i))
    const label = dateKey(date)
    date.setDate(date.getDate() + 6)
    return { label, total: week(state, date).count }
  })
  const peak = Math.max(1, ...trend.map((t) => t.total))
  const { count, last, advice } = week(state)
  return (
    <AppShell title="Training history">
      <section className="mx-auto max-w-2xl">
        <div className="mb-6 rounded-2xl bg-accent-100 p-6 text-accent-700">
          <p>This week · Monday to Sunday</p>
          <h2 className="my-2 text-3xl font-semibold">
            {count} / {state.days} workouts
          </h2>
          <p>Last week · {last} workouts</p>
          <p className="mt-4">{advice}</p>
        </div>
        {state.logs.length > 0 && (
          <figure className="mb-8">
            <figcaption className="font-medium">Workouts per week</figcaption>
            <div className="mt-4 grid grid-cols-6 gap-2">
              {trend.map(({ label, total }) => (
                <div key={label} className="text-center text-xs text-zinc-600">
                  <div className="flex h-28 flex-col justify-end gap-1">
                    {total}
                    <div
                      className="min-h-px rounded-t-md bg-accent-500"
                      style={{ height: (90 * total) / peak }}
                    />
                  </div>
                  <time dateTime={label}>{label.slice(5)}</time>
                </div>
              ))}
            </div>
          </figure>
        )}
        <p role="alert">{error}</p>
        {!state.logs.length && (
          <Link to="/plan" className="underline">
            Complete your first workout to start tracking.
          </Link>
        )}
        {[...state.logs].reverse().map((l, i) => (
          <details
            key={state.logs.length - i}
            className="border-b border-zinc-200 py-5"
          >
            <summary className="cursor-pointer">
              {l.date} · <strong>{l.session}</strong> · {l.minutes} min ·{' '}
              {l.effort}
            </summary>
            <p className="my-3 break-words">{l.notes || 'No notes'}</p>
            {l.sets.map((x, j) => (
              <p className="text-sm text-zinc-600" key={j}>
                {x.name} · {x.kg || '–'} kg × {x.reps || '–'} reps
              </p>
            ))}
          </details>
        ))}
        {state.past?.length ? (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Past plans</h2>
            {[...state.past].reverse().map((past, i) => (
              <details key={i} className="border-b border-zinc-200 py-4">
                <summary className="cursor-pointer">
                  {past.goal} · {past.plan.length} days · archived {past.date}
                </summary>
                {past.plan.map((session) => (
                  <div key={session.name} className="my-4">
                    <h3 className="font-medium">{session.name}</h3>
                    {session.exercises.map((ex) => (
                      <p key={ex.exercise} className="text-sm text-zinc-600">
                        {ex.exercise} · {ex.sets} × {ex.reps}
                      </p>
                    ))}
                  </div>
                ))}
              </details>
            ))}
          </section>
        ) : null}
      </section>
    </AppShell>
  )
}
