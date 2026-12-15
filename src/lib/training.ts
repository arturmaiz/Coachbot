import { draftPlan } from './sample-data.ts'
import type { ChatMessage, Session } from './sample-data.ts'

export type Log = {
  date: string
  session: string
  effort: string
  minutes: number
  notes: string
  sets: Array<{ name: string; kg: string; reps: string }>
}
export type Training = {
  goal: string
  days: number
  active: boolean
  messages: Array<ChatMessage>
  logs: Array<Log>
  checkIns: boolean
  ai?: boolean
  past?: Array<{ goal: string; date: string; plan: Array<Session> }>
  today?: { date: string; minutes?: number; hotel?: boolean; light?: boolean }
}
export function initial(): Training {
  return {
    goal: '',
    days: 3,
    active: false,
    checkIns: false,
    logs: [],
    messages: [
      {
        from: 'coach',
        text: 'What would you like to achieve? Choose a focus or describe your goal for your gym workouts.',
        chips: ['Build strength', 'Build muscle', 'Stay consistent'],
      },
    ],
  }
}
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function week(state: Training, now = new Date()) {
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const start = dateKey(monday)
  monday.setDate(monday.getDate() - 7)
  const previous = dateKey(monday)
  const count = state.logs.filter(
    (l) => l.date >= start && l.date <= dateKey(now),
  ).length
  const last = state.logs.filter(
    (l) => l.date >= previous && l.date < start,
  ).length
  const latest = state.logs.at(-1)
  const advice =
    count >= state.days
      ? 'Weekly goal reached. Take time to recover.'
      : latest?.effort === 'Too hard'
        ? 'Last time felt hard. Try a lighter session today.'
        : last > count && now.getDay() !== 1
          ? 'Busy week? Try a shorter workout to keep going.'
          : 'How much time do you have today?'
  return { count, last, advice }
}
const home: Session = {
  name: 'No equipment',
  focus: 'Full body',
  minutes: 25,
  exercises: ['Chair squat', 'Wall push-up', 'Glute bridge', 'Dead bug'].map(
    (exercise, i) => ({
      exercise,
      muscles: ['Legs', 'Chest', 'Glutes', 'Core'][i],
      sets: 3,
      reps: '8–10',
      restSeconds: 60,
    }),
  ),
}
export function sessions(s: Training, date = dateKey()): Array<Session> {
  const today = s.today?.date === date ? s.today : undefined
  const strength = /strength|כוח/i.test(s.goal)
  const split = draftPlan.sessions
  const rotation =
    s.days === 3
      ? [
          split[0],
          split[1],
          {
            name: 'Full body',
            focus: 'Push, pull & legs',
            minutes: 45,
            exercises: [
              split[3].exercises[0],
              ...split[2].exercises.slice(0, 3),
            ],
          },
        ]
      : split.slice(0, s.days)
  return rotation.map((base, index) => {
    const current = index === s.logs.length % s.days
    const change = current ? today : undefined
    const source = change?.hotel ? home : base
    const minutes = Math.min(source.minutes, change?.minutes ?? source.minutes)
    let remaining = minutes === source.minutes ? Infinity : minutes * 60
    const exercises = source.exercises.flatMap((ex, i) => {
      const perSet = ex.restSeconds + 60
      const sets = Math.min(
        change?.light ? 2 : ex.sets,
        Math.floor(remaining / perSet),
      )
      if (!sets) return []
      remaining -= sets * perSet
      return [
        {
          ...ex,
          sets,
          reps: strength && i === 0 && !change?.hotel ? '5–6' : ex.reps,
          note: undefined,
        },
      ]
    })
    return { ...source, minutes, exercises }
  })
}
export function reportsPain(text: string) {
  return /pain|injur|hurts?|כאב|פציעה/i.test(text)
}
export function archive(s: Training, date = dateKey()) {
  if (!s.active) return s.past
  return [
    ...(s.past ?? []),
    { goal: s.goal, date, plan: sessions({ ...s, today: undefined }, date) },
  ]
}
export function reply(s: Training, input: string, date = dateKey()): Training {
  const text = input.trim()
  const result = { ...s }
  const answer = (message: string, chips?: Array<string>) => {
    result.messages = [
      ...s.messages,
      { from: 'trainee', text },
      { from: 'coach', text: message, chips },
    ]
    return result
  }
  if (reportsPain(text))
    return answer(
      'Pause any painful movement. I can’t assess injuries. Please consult a qualified clinician before continuing.',
    )
  if (!s.goal) {
    result.goal = text
    return answer('How many days per week can you train at the gym?', [
      '2 days',
      '3 days',
      '4 days',
    ])
  }
  const days = text.match(/\b([2-4])\s*(?:days?|sessions?|times|ימים|פעמים|$)/i)
  const minutes = text.match(/\b(\d+)\s*(?:min|דקות)/i)
  const hotel = /hotel|no equipment|bodyweight|מלון|בלי ציוד/i.test(text)
  const light = /lighter|easy day|tired|too hard|עייף|קל יותר/i.test(text)
  const actions = [
    'View plan',
    '20 minutes',
    'No equipment',
    'Lighter today',
    'Reset today',
  ]
  if (/^reset today$/i.test(text)) {
    delete result.today
    return answer('Your regular workout is back.', actions)
  }
  if (minutes && (Number(minutes[1]) < 10 || Number(minutes[1]) > 60))
    return answer('Choose between 10 and 60 minutes.', actions)
  if (days && Number(days[1]) !== s.days) {
    result.past = archive(s, date)
    result.days = Number(days[1])
  }
  if (minutes || hotel || light) {
    const change = s.today?.date === date ? { ...s.today } : { date }
    if (minutes) change.minutes = Number(minutes[1])
    if (hotel) change.hotel = true
    if (light) change.light = true
    result.today = change
  }
  if (days || minutes || hotel || light) {
    const next = sessions(result, date)[s.logs.length % result.days]
    return answer(
      `Your ${result.days}-day plan is ready. Next up is ${next.name}, about ${next.minutes} minutes. ${next.exercises.map((e) => e.exercise).join(', ')}.${result.today?.date === date ? ' Today’s adjustments apply to this workout only.' : ''}`,
      actions,
    )
  }
  return answer(
    'I can change your weekly schedule or adapt the next workout. Try “2 days”, “20 minutes” or “no equipment”.',
    actions,
  )
}
