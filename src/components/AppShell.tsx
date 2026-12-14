import { Link, useRouterState } from '@tanstack/react-router'
import {
  BarbellIcon,
  ChatCircleTextIcon,
  ClockCounterClockwiseIcon,
  UserCircleIcon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'

const tabs = [
  { to: '/coach', label: 'Coach', Icon: ChatCircleTextIcon },
  { to: '/plan', label: 'Plan', Icon: BarbellIcon },
  { to: '/history', label: 'Past Plans', Icon: ClockCounterClockwiseIcon },
  { to: '/profile', label: 'Profile', Icon: UserCircleIcon },
] as const

export function AppShell({
  title,
  aside,
  children,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <div className="min-h-[100dvh] md:grid md:grid-cols-[232px_1fr]">
      {/* Side rail, md and up */}
      <aside className="sticky top-0 hidden h-[100dvh] flex-col border-r border-zinc-200 px-5 py-6 md:flex">
        <Wordmark />
        <nav className="mt-10 grid gap-1">
          {tabs.map(({ to, label, Icon }) => {
            const active = pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 ${
                  active
                    ? 'bg-white font-medium text-zinc-900 shadow-[0_1px_0_rgba(24,24,27,0.04),0_0_0_1px_rgba(24,24,27,0.06)]'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Icon size={20} weight={active ? 'fill' : 'regular'} />
                {label}
              </Link>
            )
          })}
        </nav>
        <PreviewTag className="mt-auto" />
      </aside>

      <div className="flex min-h-[100dvh] flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200/70 bg-canvas px-4 py-3 backdrop-blur md:px-10 md:py-5">
          <div className="flex items-center gap-3">
            <span className="md:hidden">
              <Wordmark compact />
            </span>
            <h1 className="text-base font-semibold tracking-tight md:text-xl">
              {title}
            </h1>
          </div>
          {aside}
        </header>

        <main className="flex-1 px-4 pb-28 pt-5 md:px-10 md:pb-12 md:pt-8">
          {children}
        </main>

        {/* Bottom tab bar, mobile */}
        <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          {tabs.map(({ to, label, Icon }) => {
            const active = pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${
                  active ? 'text-zinc-900' : 'text-zinc-400'
                }`}
              >
                <Icon size={22} weight={active ? 'fill' : 'regular'} />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-7 place-items-center rounded-lg bg-zinc-900 text-white">
        <BarbellIcon size={16} weight="bold" />
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight">
          Coachbot
        </span>
      )}
    </span>
  )
}

export function PreviewTag({ className = '' }: { className?: string }) {
  return (
    <p
      className={`rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-xs leading-relaxed text-zinc-500 ${className}`}
    >
      Preview with sample data. Nothing is saved yet.
    </p>
  )
}
