import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpIcon } from '@phosphor-icons/react'
import { AppShell } from '#/components/AppShell'
import { useTraining } from '#/lib/useTraining'
import { interpret } from '#/lib/coachAI'
import { reply, week, reportsPain } from '#/lib/training'
import type { ChatMessage } from '#/lib/sample-data'

export const Route = createFileRoute('/coach')({ component: Coach })

function Coach() {
  const navigate = useNavigate()
  const { state, save, error, ready } = useTraining()
  const messages = state.messages
  const [draft, setDraft] = useState('')
  const [busy, pending] = useState(false)
  const [notice, notify] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])
  if (!ready) return null
  function send(text: string) {
    if (!busy) void submit(text)
  }
  async function submit(text: string) {
    if (!text.trim()) return
    if (text === 'View plan') return void navigate({ to: '/plan' })
    let next = reply(state, text)
    notify('')
    if (
      import.meta.env.DEV &&
      state.ai &&
      !reportsPain(text) &&
      state.goal &&
      !messages.at(-1)?.chips?.includes(text)
    ) {
      pending(true)
      try {
        const data = JSON.stringify({
          goal: state.goal,
          days: state.days,
          recent: messages.slice(-5),
          workouts: state.logs
            .slice(-5)
            .map(({ date, session, minutes, effort }) => ({
              date,
              session,
              minutes,
              effort,
            })),
          request: text,
        })
        const answer = await interpret({ data })
        if (!answer) notify('Claude unavailable. Using local coaching.')
        else if (answer.command) {
          next = reply(state, answer.command)
          next.messages[next.messages.length - 2] = { from: 'trainee', text }
        } else if (answer.message)
          next = {
            ...state,
            messages: [
              ...messages,
              { from: 'trainee', text },
              { from: 'coach', text: answer.message, chips: ['View plan'] },
            ],
          }
      } catch {
        notify('Claude unavailable. Using local coaching.')
      } finally {
        pending(false)
      }
    }
    if (save(next)) setDraft('')
  }
  const summary = week(state)
  return (
    <AppShell
      title="Coach"
      aside={
        <span className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--color-accent-500)] opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-[var(--color-accent-500)]" />
          </span>
          {state.active ? 'Training' : 'Getting started'}
        </span>
      }
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4 pb-24">
        {messages.map((m, i) => (
          <Bubble
            key={i}
            message={i === messages.length - 1 ? m : { ...m, chips: undefined }}
            index={i}
            onChip={send}
          />
        ))}
        {state.checkIns && state.active && (
          <Bubble
            message={{
              from: 'coach',
              text: `This week · ${summary.count} of ${state.days} sessions. Last week · ${summary.last}. ${summary.advice}`,
            }}
            index={0}
            onChip={send}
          />
        )}
        <p role="status">{busy ? 'Thinking…' : notice}</p>
        <p role="alert">{error}</p>
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
        className="fixed inset-x-0 bottom-[60px] z-10 border-t border-zinc-200/70 bg-canvas px-4 py-3 backdrop-blur md:bottom-0 md:left-[232px] md:px-10 md:py-5"
      >
        <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-2xl bg-white p-1.5 pl-4 shadow-[0_0_0_1px_rgba(24,24,27,0.1),0_8px_24px_-12px_rgba(24,24,27,0.12)]">
          <label className="sr-only" htmlFor="msg">
            Message your Coach
          </label>
          <textarea
            disabled={busy}
            id="msg"
            maxLength={500}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(draft)
              }
            }}
            placeholder="Message your Coach"
            className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-zinc-400"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            aria-label="Send"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-900 text-white transition-transform active:scale-[0.96] disabled:bg-zinc-200 disabled:text-zinc-400"
          >
            <ArrowUpIcon size={18} weight="bold" />
          </button>
        </div>
      </form>
    </AppShell>
  )
}

function Bubble({
  message,
  index,
  onChip,
}: {
  message: ChatMessage
  index: number
  onChip: (text: string) => void
}) {
  const coach = message.from === 'coach'
  return (
    <div
      className={`rise flex max-w-[85%] flex-col gap-2 ${coach ? 'self-start' : 'items-end self-end'}`}
      style={{ '--i': Math.min(index, 8) } as React.CSSProperties}
    >
      <p
        className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
          coach
            ? 'rounded-bl-md bg-white text-zinc-800 shadow-[0_0_0_1px_rgba(24,24,27,0.06)]'
            : 'rounded-br-md bg-zinc-900 text-zinc-50'
        }`}
      >
        {message.text}
      </p>
      {message.chips && (
        <div className="flex flex-wrap gap-2">
          {message.chips.map((c) => (
            <button
              key={c}
              onClick={() => onChip(c)}
              className="rounded-full border border-[var(--color-accent-100)] bg-[var(--color-accent-50)] px-3.5 py-1.5 text-sm text-[var(--color-accent-700)] transition-colors hover:border-[var(--color-accent-500)] active:scale-[0.98]"
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
