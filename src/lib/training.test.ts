import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, reply, sessions, week } from './training.ts'
import type { Log } from './training.ts'

const state = reply(reply(initial(), 'Build strength'), '3 days')
const today = '2026-06-01'
test('customizes weekly rotation and strength reps', () => {
  assert.equal(sessions(state).length, 3)
  assert.equal(sessions(state)[0].exercises[0].reps, '5–6')
  assert.equal(sessions(reply(state, 'Switch to 2 days')).length, 2)
  assert.equal(sessions(reply(state, '4 days')).length, 4)
})
test('temporary adjustments compose and expire without changing the base plan', () => {
  const short = reply(state, '20 minutes', today)
  const adjusted = reply(short, 'No equipment', today)
  const plan = sessions(adjusted, today)
  assert.equal(plan[0].minutes, 20)
  assert.equal(plan[0].name, 'No equipment')
  assert.deepEqual(plan.slice(1), sessions(state).slice(1))
  assert.deepEqual(sessions(adjusted, '2026-06-02'), sessions(state))
  assert.deepEqual(
    sessions(reply(adjusted, 'Reset today'), today),
    sessions(state),
  )
})
test('rejects unsupported durations and avoids adjustments on pain reports', () => {
  for (const prompt of ['0 minutes', '90 minutes', 'pain, 20 minutes'])
    assert.equal(reply(state, prompt).today, undefined)
})
test('weeks start on local Monday and include Sunday across month boundaries', () => {
  const logs: Array<Log> = ['2026-05-24', '2026-05-31', today].map((date) => ({
    date,
    session: 'Upper A',
    minutes: 30,
    effort: 'Too hard',
    sets: [],
    notes: '',
  }))
  const summary = week({ ...state, logs }, new Date(2026, 5, 1))
  assert.equal(summary.count, 1)
  assert.equal(summary.last, 1)
  assert.match(summary.advice, /lighter/)
})
test('archives the regular plan when a weekly schedule changes', () => {
  const active = reply({ ...state, active: true }, 'No equipment', today)
  const updated = reply(active, '2 days', today)
  assert.deepEqual(updated.past?.[0].plan, sessions(state))
  assert.equal(updated.days, 2)
})
