import { createFileRoute, Link } from '@tanstack/react-router'
import { Wordmark } from '#/components/AppShell'

export const Route = createFileRoute('/login')({ component: Login })
function Login() {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-5xl flex-col px-6 py-10">
      <Wordmark />
      <section className="rise my-auto grid items-center gap-10 py-16 md:grid-cols-[3fr_2fr]">
        <div>
          <h1 className="max-w-[14ch] text-5xl font-semibold tracking-tight md:text-6xl">
            A training plan that fits your week.
          </h1>
          <p className="my-6 max-w-md text-lg text-zinc-600">
            Set a goal, adjust today’s workout and track what you actually did.
          </p>
          <Link
            to="/coach"
            className="inline-block rounded-xl bg-zinc-900 px-6 py-3 text-white"
          >
            Open Coach
          </Link>
          <p className="mt-4 max-w-sm text-sm text-zinc-500">
            Single-user preview. Anyone using this browser can read your
            entries. Avoid sensitive details. Clear your data in Profile.
          </p>
        </div>
        <div className="rounded-3xl bg-accent-100 p-8">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-700">
            Try asking
          </p>
          {[
            'I have 20 minutes',
            'No equipment today',
            'Switch to 2 days a week',
          ].map((q) => (
            <p
              className="mt-4 border-t border-accent-500/30 pt-4 text-xl"
              key={q}
            >
              {q}
            </p>
          ))}
        </div>
      </section>
    </main>
  )
}
