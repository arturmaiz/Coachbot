import { useCallback, useEffect, useState } from 'react'
import { normalizeExercise } from '#/lib/exercise-demo'
import type { DemoResult } from '#/lib/exercise-demo'
import { findExerciseDemo } from '#/server/exercise-demo'

// Reopening the same Exercise does not ask the server again. Failed lookups
// are forgotten so "Try again" really tries again.
const requests = new Map<string, Promise<DemoResult>>()

function load(exercise: string) {
  const key = normalizeExercise(exercise)
  let request = requests.get(key)
  if (!request) {
    request = findExerciseDemo({ data: { exercise } }).then(
      (result) => {
        if (result.status === 'unavailable') requests.delete(key)
        return result
      },
      (error: unknown) => {
        requests.delete(key)
        throw error
      },
    )
    requests.set(key, request)
  }
  return request
}

export type DemoState = DemoResult | { status: 'loading'; exercise: string }

export function useExerciseDemo(exercise: string) {
  const [state, setState] = useState<DemoState>({
    status: 'loading',
    exercise,
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    setState({ status: 'loading', exercise })
    load(exercise).then(
      (result) => live && setState(result),
      () => live && setState({ status: 'unavailable', exercise }),
    )
    return () => {
      live = false
    }
  }, [exercise, attempt])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  return [state, retry] as const
}
