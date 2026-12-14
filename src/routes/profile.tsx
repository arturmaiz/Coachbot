import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { PencilSimpleIcon } from '@phosphor-icons/react'
import { AppShell } from '#/components/AppShell'
import { Button } from '#/components/Button'
import { profile, trainee } from '#/lib/sample-data'

export const Route = createFileRoute('/profile')({ component: Profile })

function Profile() {
  const [confirming, setConfirming] = useState(false)

  return (
    <AppShell title="Profile">
      <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-14">
        <div>
          <div className="grid size-16 place-items-center rounded-2xl bg-[var(--color-accent-100)] text-xl font-semibold text-[var(--color-accent-700)]">
            DO
          </div>
          <p className="mt-4 text-lg font-semibold tracking-tight">{trainee.name}</p>
          <p className="text-sm text-zinc-500">{trainee.email}</p>
          <p className="mt-6 text-sm leading-relaxed text-zinc-500">
            Your Coach uses these answers. Changing them does not change your plan by itself: ask your Coach to update it.
          </p>
        </div>

        <div>
          <dl className="divide-y divide-zinc-200 border-y border-zinc-200">
            {profile.map((f, i) => (
              <div
                key={f.label}
                className="rise group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-4 sm:grid-cols-[180px_1fr_auto]"
                style={{ '--i': i } as React.CSSProperties}
              >
                <dt className="text-sm text-zinc-500">{f.label}</dt>
                <dd className="col-span-2 row-start-2 text-[15px] sm:col-span-1 sm:row-start-auto">{f.value}</dd>
                <button
                  aria-label={`Edit ${f.label}`}
                  className="col-start-2 row-start-1 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:col-start-auto"
                >
                  <PencilSimpleIcon size={16} />
                </button>
              </div>
            ))}
          </dl>

          <section className="mt-12 rounded-2xl border border-red-200 p-5">
            <h2 className="text-sm font-semibold text-red-800">Delete account</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
              Permanently deletes your account, Profile, conversation and every Workout Plan, including injury details.
            </p>
            {confirming ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="danger">Yes, delete everything</Button>
                <Button variant="ghost" onClick={() => setConfirming(false)}>
                  Keep my account
                </Button>
              </div>
            ) : (
              <Button variant="danger" className="mt-4" onClick={() => setConfirming(true)}>
                Delete my account
              </Button>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  )
}
