'use client'

import { useEffect, useState } from 'react'
import { Card } from './Card'

const KEY = 'ktc-admin-timer'
type State = { base: number; since: number | null }

const pad = (n: number) => String(n).padStart(2, '0')

/** Work timer. Stored as timestamps so it keeps running across page changes and reloads. */
export function Timer() {
  const [timer, setTimer] = useState<State>({ base: 0, since: null })
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (saved && typeof saved.base === 'number') setTimer(saved)
    } catch {
      // Unreadable or blocked storage: start from zero.
    }
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])

  const save = (next: State) => {
    setTimer(next)
    setNow(Date.now())
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Storage blocked: the timer still works until the page closes.
    }
  }

  const running = timer.since !== null
  const elapsed = timer.base + (timer.since !== null && now !== null ? Math.max(0, now - timer.since) : 0)
  const s = Math.floor(elapsed / 1000)

  return (
    <Card id="work-timer" title="Timer" sub="Time on the current task" className="flex flex-col">
      <p role="timer" className="mt-4 text-5xl font-semibold tracking-tight tabular-nums">
        {pad(Math.floor(s / 3600))}:{pad(Math.floor(s / 60) % 60)}:{pad(s % 60)}
      </p>
      <p className="mt-1 text-xs text-black/70 tabular-nums">
        India time {now === null ? '--:--' : new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(now)}
      </p>
      <div className="mt-auto flex gap-2 pt-4">
        <button
          type="button"
          onClick={() => save(running ? { base: elapsed, since: null } : { base: timer.base, since: Date.now() })}
          className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white hover:bg-orange hover:text-black focus-visible:outline-2 focus-visible:outline-orange"
        >
          {running ? 'Pause' : elapsed ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          onClick={() => save({ base: 0, since: null })}
          className="rounded-full bg-soft px-5 py-2 text-sm font-medium hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-orange"
        >
          Reset
        </button>
      </div>
    </Card>
  )
}
