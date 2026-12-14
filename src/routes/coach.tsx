import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpIcon } from '@phosphor-icons/react'
import { AppShell } from '#/components/AppShell'
import { ExerciseDemo } from '#/components/ExerciseDemo'
import { draftPlan, onboardingChat } from '#/lib/sample-data'
import type { ChatMessage } from '#/lib/sample-data'

export const Route = createFileRoute('/coach')({ component: Coach })

function Coach() {
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Array<ChatMessage>>(onboardingChat)
  const [draft, setDraft] = useState('')
  // The message the preview Coach is "thinking" about, if any.
  const [pending, setPending] = useState<string | null>(null)
  const thinking = pending !== null
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, thinking])

  useEffect(() => {
    if (pending === null) return
    const t = setTimeout(() => {
      setMessages((m) => [...m, previewReply(pending)])
      setPending(null)
    }, 1400)
    return () => clearTimeout(t)
  }, [pending])

  function send(text: string) {
    if (!text.trim()) return
    if (text === 'Show my Draft Plan') return void navigate({ to: '/plan' })
    setMessages((m) => [...m, { from: 'trainee', text }])
    setDraft('')
    setPending(text)
  }

  return (
    <AppShell
      title="Coach"
      aside={
        <span className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--color-accent-500)] opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-[var(--color-accent-500)]" />
          </span>
          Onboarding
        </span>
      }
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-4 pb-24">
        {messages.map((m, i) => (
          <Bubble key={i} message={m} index={i} onChip={send} />
        ))}
        {thinking && (
          <div className="flex gap-1.5 self-start rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-[0_0_0_1px_rgba(24,24,27,0.06)]">
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className="size-1.5 animate-bounce rounded-full bg-zinc-400"
                style={{ animationDelay: `${d * 140}ms` }}
              />
            ))}
          </div>
        )}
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
            id="msg"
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
            disabled={!draft.trim() || thinking}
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

const ASKS_HOW = /\bhow\b|\bshow me\b|\bform\b|\bvideo\b|\bdemo\b|don'?t know|not sure|what is/i

/** The Exercise from the Draft Plan that a message names, if any. */
function mentionedExercise(text: string) {
  const said = ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `
  for (const session of draftPlan.sessions) {
    for (const { exercise } of session.exercises) {
      const name = exercise.toLowerCase().replace(/[^a-z0-9]+/g, ' ')
      // "Barbell bench press" is also asked about as "bench press".
      const short = name.split(' ').slice(1).join(' ')
      if (said.includes(` ${name} `)) return exercise
      if (short.includes(' ') && said.includes(` ${short} `)) return exercise
    }
  }
  return null
}

// Stands in for the real Coach until it calls the Claude API. The real Coach
// shows a demo with the show_exercise_demo tool in #/lib/coach-tools.
function previewReply(text: string): ChatMessage {
  const exercise = mentionedExercise(text)
  if (exercise && ASKS_HOW.test(text)) {
    return {
      from: 'coach',
      text: `Here is the most-watched form tutorial for the ${exercise.toLowerCase()}. Watch it once before your first set, then start light.`,
      demo: exercise,
    }
  }
  return {
    from: 'coach',
    text: "In the real app I'd answer here and update your plan. This preview only has sample replies. Try asking how to do an Exercise from your plan.",
  }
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
      className={`rise flex max-w-[85%] flex-col gap-2 ${coach ? 'self-start' : 'items-end self-end'} ${message.demo ? 'w-full sm:max-w-md' : ''}`}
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
      {message.demo && (
        <div className="rounded-2xl bg-white p-2.5 pb-3 shadow-[0_0_0_1px_rgba(24,24,27,0.06)]">
          <ExerciseDemo exercise={message.demo} />
        </div>
      )}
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
