import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { AppShell } from '#/components/AppShell'
import { Button } from '#/components/Button'
import { initial, archive } from '#/lib/training'
import { useTraining } from '#/lib/useTraining'

export const Route = createFileRoute('/profile')({ component: Profile })
function Profile() {
  const { state, save, error, ready } = useTraining()
  const navigate = useNavigate()
  if (!ready) return null
  return (
    <AppShell title="Profile">
      <div className="mx-auto grid max-w-xl gap-6">
        <h2 className="text-2xl font-semibold">
          {state.goal || 'Set your goal in Coach'}
        </h2>
        <p>
          {state.days} workouts per week · {state.logs.length} completed
        </p>
        {state.goal && (
          <Button
            variant="secondary"
            onClick={() => {
              const next = initial()
              if (
                save({
                  ...state,
                  goal: '',
                  active: false,
                  today: undefined,
                  past: archive(state),
                  messages: [...state.messages, ...next.messages],
                })
              )
                void navigate({ to: '/coach' })
            }}
          >
            Start a new plan and keep history
          </Button>
        )}
        <label className="flex gap-3">
          <input
            type="checkbox"
            checked={state.checkIns}
            onChange={(e) => save({ ...state, checkIns: e.target.checked })}
          />
          Show a weekly check-in when I open Coach
        </label>
        {import.meta.env.DEV && (
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={!!state.ai}
              onChange={(e) => save({ ...state, ai: e.target.checked })}
            />
            Use Claude for typed follow-ups. Sends your goal, recent chat,
            workout summaries and current request to Anthropic. Requires a
            configured development server.
          </label>
        )}
        <p className="text-sm text-zinc-600">
          Your records are stored in this browser. Clearing them removes the
          entire plan.
        </p>
        <Button
          variant="danger"
          onClick={() => {
            if (
              window.confirm(
                'Erase all local workouts, messages and preferences?',
              ) &&
              save(initial())
            )
              void navigate({ to: '/coach' })
          }}
        >
          Clear local data
        </Button>
        <p role="alert">{error}</p>
      </div>
    </AppShell>
  )
}
