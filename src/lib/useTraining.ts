import { useEffect, useState } from 'react'
import { initial } from './training'
import type { Training } from './training'

const key = 'coachbot.training.v1'
export function useTraining() {
  const [state, set] = useState(initial)
  const [error, warn] = useState('')
  const [ready, loaded] = useState(false)
  const [snapshot, setSnapshot] = useState<string | null>(null)
  useEffect(() => {
    function read() {
      try {
        const raw = localStorage.getItem(key)
        const saved: Training = raw ? JSON.parse(raw) : initial()
        if (
          !Array.isArray(saved.logs) ||
          !Array.isArray(saved.messages) ||
          ![2, 3, 4].includes(saved.days)
        )
          throw new Error()
        setSnapshot(raw)
        set(saved)
      } catch {
        warn('Cannot read local data. Check your browser storage.')
      }
      loaded(true)
    }
    read()
    window.addEventListener('storage', read)
    return () => window.removeEventListener('storage', read)
  }, [])
  function save(next: Training) {
    try {
      if (localStorage.getItem(key) !== snapshot) {
        warn('Your plan changed in another tab. Reload before saving.')
        return false
      }
      const serialized = JSON.stringify(next)
      localStorage.setItem(key, serialized)
      setSnapshot(serialized)
      set(next)
      warn('')
      return true
    } catch {
      warn('Could not save. Free up browser storage and retry.')
      return false
    }
  }
  return { state, save, error, ready }
}
