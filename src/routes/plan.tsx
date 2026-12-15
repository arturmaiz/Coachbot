import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import {
  CheckIcon,
  PencilSimpleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { AppShell } from '#/components/AppShell'
import { Button } from '#/components/Button'
import { useTraining } from '#/lib/useTraining'
import { sessions, reply, week } from '#/lib/training'
import { WorkoutLog } from '#/components/WorkoutLog'

export const Route = createFileRoute('/plan')({ component: Plan })

function Plan() {
  const navigate = useNavigate()
  const { state, save, error, ready } = useTraining()
  const [selected, select] = useState<number>()
  if (!ready) return null
  if (!state.goal)
    return (
      <AppShell title="Plan">
        <Button onClick={() => void navigate({ to: '/coach' })}>
          Set a goal with Coach
        </Button>
      </AppShell>
    )
  const status = state.active ? 'active' : 'draft'
  const next = state.logs.length % state.days
  const day = selected !== undefined && selected < state.days ? selected : next
  const plan = { goal: state.goal, sessions: sessions(state) }
  const session = plan.sessions[day]
  const totalSets = session.exercises.reduce((n, e) => n + e.sets, 0)

  return (
    <AppShell
      title={status === 'draft' ? 'Draft Plan' : 'Active Plan'}
      aside={
        status === 'active' && (
          <Button
            variant="ghost"
            className="px-3"
            onClick={() => void navigate({ to: '/coach' })}
          >
            <PencilSimpleIcon size={18} />
            Edit
          </Button>
        )
      }
    >
      <div className="mx-auto max-w-4xl">
        <p role="alert">{error}</p>
        {status === 'draft' && (
          <div className="rise mb-8 flex flex-col gap-4 rounded-2xl border border-[var(--color-accent-100)] bg-[var(--color-accent-50)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] leading-relaxed text-[var(--color-accent-700)]">
              Your Coach proposed this plan. Accept it to make it your Active
              Plan, or ask for changes.
            </p>
            <div className="flex shrink-0 gap-2">
              <Button
                variant="secondary"
                onClick={() => void navigate({ to: '/coach' })}
              >
                Change something
              </Button>
              <Button onClick={() => save({ ...state, active: true })}>
                <CheckIcon size={16} weight="bold" />
                Accept
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_260px] md:gap-12">
          <div>
            <p className="text-sm text-zinc-500">Goal</p>
            <h2 className="mt-1 max-w-[30ch] text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
              {plan.goal}
            </h2>

            <div
              className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
              role="tablist"
            >
              {plan.sessions.map((s, i) => (
                <button
                  key={s.name}
                  role="tab"
                  aria-selected={i === day}
                  onClick={() => select(i)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-left transition-all duration-200 active:scale-[0.98] ${
                    i === day
                      ? 'bg-zinc-900 text-white'
                      : 'bg-white text-zinc-600 shadow-[0_0_0_1px_rgba(24,24,27,0.08)] hover:text-zinc-900'
                  }`}
                >
                  <span className="block text-sm font-medium">{s.name}</span>
                  <span
                    className={`block text-xs ${i === day ? 'text-zinc-400' : 'text-zinc-400'}`}
                  >
                    {s.focus}
                  </span>
                </button>
              ))}
            </div>

            {state.active && day === next && (
              <div className="mt-5 rounded-2xl bg-accent-100 p-4">
                <p className="mb-3 font-medium text-accent-700">
                  Next workout · {session.minutes} min
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    '20 minutes',
                    'No equipment',
                    'Lighter today',
                    'Reset today',
                  ].map((c) => (
                    <Button
                      key={c}
                      variant="secondary"
                      onClick={() => save(reply(state, c))}
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-6 flex items-baseline justify-between border-b border-zinc-200 pb-3 text-xs text-zinc-500">
              <span>Exercise</span>
              <span className="grid grid-cols-[96px_56px] whitespace-nowrap text-right">
                <span>Sets x reps</span>
                <span>Rest</span>
              </span>
            </div>
            <ol key={day} className="divide-y divide-zinc-200">
              {session.exercises.map((ex, i) => (
                <li
                  key={ex.exercise}
                  className="rise flex items-start justify-between gap-4 py-4"
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <div className="flex gap-4">
                    <span className="mt-0.5 font-mono text-xs text-zinc-400">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="text-[15px] font-medium">{ex.exercise}</p>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        {ex.muscles}
                      </p>
                      {ex.note && (
                        <p className="mt-2 flex items-start gap-1.5 text-sm text-amber-800">
                          <WarningCircleIcon
                            size={16}
                            className="mt-0.5 shrink-0"
                          />
                          {ex.note}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="grid shrink-0 grid-cols-[96px_56px] whitespace-nowrap text-right font-mono text-sm">
                    <span>
                      {ex.sets} x{' '}
                      {ex.reps.length > 6 ? ex.reps.split(' ')[0] : ex.reps}
                    </span>
                    <span className="text-zinc-500">
                      {ex.restSeconds ? `${ex.restSeconds}s` : '-'}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            {state.active &&
              (day === next ? (
                <WorkoutLog
                  key={JSON.stringify(session) + state.logs.length}
                  session={session}
                  state={state}
                  save={(s) => {
                    if (!save(s)) return false
                    select(undefined)
                    return true
                  }}
                />
              ) : (
                <Button onClick={() => select(next)}>
                  Return to next workout
                </Button>
              ))}
          </div>

          <dl className="grid h-fit grid-cols-2 gap-x-6 gap-y-5 border-t border-zinc-200 pt-6 md:sticky md:top-28 md:grid-cols-1 md:border-l md:border-t-0 md:pl-8 md:pt-1">
            <Stat label="This week" value={`${week(state).count} completed`} />
            <Stat
              label="Sessions per week"
              value={String(plan.sessions.length)}
            />
            <Stat label="Next up" value={plan.sessions[next].name} />
            <Stat
              label="This Session"
              value={`${session.minutes} min, ${totalSets} sets`}
            />
          </dl>
        </div>
      </div>
    </AppShell>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-1 font-mono text-[15px] tracking-tight">{value}</dd>
    </div>
  )
}
