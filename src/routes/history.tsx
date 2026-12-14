import { createFileRoute } from '@tanstack/react-router'
import { CaretRightIcon } from '@phosphor-icons/react'
import { AppShell } from '#/components/AppShell'
import { pastPlans } from '#/lib/sample-data'

export const Route = createFileRoute('/history')({ component: History })

function History() {
  return (
    <AppShell title="Past Plans">
      <div className="mx-auto max-w-3xl">
        <p className="max-w-[60ch] text-[15px] leading-relaxed text-zinc-600">
          Plans you followed before your current one. They are read-only, so you can always see what worked.
        </p>
        <ul className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
          {pastPlans.map((p, i) => (
            <li key={p.id} className="rise" style={{ '--i': i } as React.CSSProperties}>
              <button className="group grid w-full grid-cols-[1fr_auto] items-center gap-4 py-5 text-left">
                <div>
                  <p className="font-mono text-xs text-zinc-500">{p.ran}</p>
                  <p className="mt-1.5 text-[17px] font-medium tracking-tight">{p.goal}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {p.planLengthWeeks} weeks, {p.sessionsPerWeek} Sessions a week
                  </p>
                </div>
                <CaretRightIcon size={18} className="text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  )
}
