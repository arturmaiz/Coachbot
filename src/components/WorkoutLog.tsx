import { useState } from 'react'
import { Button } from './Button'
import { dateKey } from '#/lib/training'
import type { Training } from '#/lib/training'
import type { Session } from '#/lib/sample-data'

export function WorkoutLog({
  state,
  session,
  save,
}: {
  state: Training
  session: Session
  save: (s: Training) => boolean
}) {
  const [open, toggle] = useState(false)
  const latest = state.logs.at(-1)
  if (!open)
    return (
      <div className="mt-6 grid gap-3">
        {latest && (
          <p className="text-sm text-accent-700" role="status">
            Last saved · {latest.session} · {latest.date} · {latest.effort}
          </p>
        )}
        <Button onClick={() => toggle(true)}>Finish workout</Button>
      </div>
    )
  return (
    <form
      className="mt-6 grid gap-5 rounded-2xl bg-white p-5"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const value = (k: string) => String(data.get(k) ?? '').trim()
        const sets = session.exercises
          .flatMap((ex, i) =>
            Array.from({ length: ex.sets }, (_, j) => ({
              name: ex.exercise,
              kg: value('kg' + i + '-' + j),
              reps: value('reps' + i + '-' + j),
            })),
          )
          .filter((x) => x.kg || x.reps)
        const entry = {
          session: session.name,
          date: dateKey(),
          minutes: Number(value('minutes')),
          effort: value('effort'),
          notes: value('notes'),
          sets,
        }
        const feedback =
          entry.effort === 'Too hard'
            ? 'Want a lighter workout next time?'
            : entry.effort === 'Too easy'
              ? 'Review your logged sets before your next session.'
              : 'Keep this pace for the next workout.'
        const next = { ...state, logs: [...state.logs, entry] }
        delete next.today
        if (
          save({
            ...next,
            messages: [
              ...state.messages,
              {
                from: 'coach',
                text: `Saved ${entry.session} · ${entry.minutes} min · ${entry.effort}. ${feedback}`,
                chips: ['View plan', 'Lighter today'],
              },
            ],
          })
        )
          toggle(false)
      }}
    >
      <h3 className="text-xl font-semibold">How did it go?</h3>
      <div className="flex flex-wrap gap-3">
        {['Too easy', 'Just right', 'Too hard'].map((v) => (
          <label
            className="flex items-center gap-2 rounded-xl border border-zinc-200 p-3 text-sm has-checked:border-accent-500"
            key={v}
          >
            <input type="radio" name="effort" required value={v} />
            {v}
          </label>
        ))}
      </div>
      <label>
        Minutes trained
        <input
          className="mt-1 block w-full rounded-lg border border-zinc-200 p-2"
          name="minutes"
          type="number"
          min="1"
          max="480"
          required
          defaultValue={session.minutes}
        />
      </label>
      <details>
        <summary className="cursor-pointer font-medium">
          Log weights and reps (optional)
        </summary>
        {session.exercises.map((ex, i) => {
          const previous = [...state.logs]
            .reverse()
            .find((l) => l.sets.some((x) => x.name === ex.exercise))
            ?.sets.filter((x) => x.name === ex.exercise)
          return (
            <fieldset className="mt-5" key={ex.exercise}>
              <legend>{ex.exercise}</legend>
              {previous && (
                <p className="text-sm text-zinc-500">
                  Last time ·{' '}
                  {previous
                    .map((x) => (x.kg || '–') + ' kg × ' + (x.reps || '–'))
                    .join(', ')}
                </p>
              )}
              {Array.from({ length: ex.sets }, (_, j) => (
                <div
                  className="mt-2 grid grid-cols-[3rem_1fr_1fr] items-end gap-2 text-sm"
                  key={j}
                >
                  Set {j + 1}
                  {['kg', 'reps'].map((unit) => (
                    <label key={unit}>
                      {unit}
                      <input
                        className="block w-full rounded-lg border border-zinc-200 p-2"
                        type="number"
                        name={unit + i + '-' + j}
                        min={unit === 'kg' ? 0 : 1}
                        step={unit === 'kg' ? 0.01 : 1}
                        max="999"
                      />
                    </label>
                  ))}
                </div>
              ))}
            </fieldset>
          )
        })}
      </details>
      <label>
        Notes (optional)
        <textarea
          name="notes"
          maxLength={500}
          className="mt-1 block w-full rounded-lg border border-zinc-200 p-2"
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit">Save workout</Button>
        <Button type="button" variant="ghost" onClick={() => toggle(false)}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
