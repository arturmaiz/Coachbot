import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { GoogleLogoIcon } from '@phosphor-icons/react'
import { Button } from '#/components/Button'
import { PreviewTag, Wordmark } from '#/components/AppShell'
import { draftPlan } from '#/lib/sample-data'

export const Route = createFileRoute('/login')({ component: Login })

function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) return setError('Enter a valid email address.')
    if (password.length < 8) return setError('Use at least 8 characters.')
    setError(null)
    if (mode === 'signup') setSent(true)
    else void navigate({ to: '/coach' })
  }

  const session = draftPlan.sessions[0]

  return (
    <div className="grid min-h-[100dvh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col px-5 py-8 sm:px-10 md:px-14 md:py-12">
        <Wordmark />
        <div className="my-auto w-full max-w-sm py-12">
          {sent ? (
            <div className="rise">
              <h1 className="text-2xl font-semibold tracking-tight">Check your inbox</h1>
              <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
                We sent a confirmation link to <span className="font-medium text-zinc-900">{email}</span>.
                Open it to meet your Coach.
              </p>
              <Button variant="secondary" className="mt-8 w-full" onClick={() => void navigate({ to: '/coach' })}>
                I confirmed, continue
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                {mode === 'signup' ? 'Your plan, built in one conversation' : 'Welcome back'}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
                {mode === 'signup'
                  ? 'Tell the Coach what you want to achieve. It builds the Workout Plan, and you can change anything.'
                  : 'Log in to pick up where you and your Coach left off.'}
              </p>

              <Button variant="secondary" className="mt-8 w-full" onClick={() => void navigate({ to: '/coach' })}>
                <GoogleLogoIcon size={18} weight="bold" />
                Continue with Google
              </Button>

              <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
                <span className="h-px flex-1 bg-zinc-200" />
                or with email
                <span className="h-px flex-1 bg-zinc-200" />
              </div>

              <form onSubmit={submit} noValidate className="grid gap-5">
                <label className="grid gap-2">
                  <span className="text-sm font-medium">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-[15px] outline-none transition-shadow focus:border-zinc-400 focus:shadow-[0_0_0_3px_rgba(63,138,99,0.15)]"
                  />
                </label>
                <label className="grid gap-2">
                  <span className="text-sm font-medium">Password</span>
                  <input
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-[15px] outline-none transition-shadow focus:border-zinc-400 focus:shadow-[0_0_0_3px_rgba(63,138,99,0.15)]"
                  />
                  <span className="text-xs text-zinc-500">At least 8 characters.</span>
                </label>
                {error && (
                  <p role="alert" className="-mt-2 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full">
                  {mode === 'signup' ? 'Create account' : 'Log in'}
                </Button>
              </form>

              <p className="mt-6 text-sm text-zinc-600">
                {mode === 'signup' ? 'Already have an account?' : 'New to Coachbot?'}{' '}
                <button
                  className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900"
                  onClick={() => {
                    setMode(mode === 'signup' ? 'login' : 'signup')
                    setError(null)
                  }}
                >
                  {mode === 'signup' ? 'Log in' : 'Create an account'}
                </button>
              </p>
            </>
          )}
        </div>
        <PreviewTag className="max-w-sm" />
      </section>

      {/* A real Session as the visual: what you get, not a stock photo. */}
      <section className="relative hidden overflow-hidden bg-zinc-900 md:block">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,rgba(63,138,99,0.28),transparent_60%)]" />
        <div className="relative flex h-full flex-col justify-end p-14">
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Sample from a 6-week plan for a Trainee with a sore left shoulder
          </p>
          <div className="mt-5 max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-white">{session.name}</h2>
              <span className="font-mono text-xs text-zinc-400">{session.minutes} min</span>
            </div>
            <ul className="mt-5 divide-y divide-white/10">
              {session.exercises.map((ex, i) => (
                <li key={ex.exercise} className="rise flex items-center justify-between gap-4 py-3" style={{ '--i': i } as React.CSSProperties}>
                  <div>
                    <p className="text-[15px] text-zinc-100">{ex.exercise}</p>
                    {ex.note && <p className="mt-0.5 text-xs text-[var(--color-accent-100)]/80">{ex.note}</p>}
                  </div>
                  <span className="shrink-0 font-mono text-sm text-zinc-300">
                    {ex.sets} x {ex.reps}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
