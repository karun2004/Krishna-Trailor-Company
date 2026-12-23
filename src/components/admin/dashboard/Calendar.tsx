'use client'

import Link from 'next/link'
import { useState } from 'react'
import { dayKey } from './data'

export type Enquiry = { id: string; name: string; division: string; status: string; created_at: string }

const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const SHORT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })

/** Month view. Days with enquiries carry an orange dot; picking one lists them, otherwise the latest show. */
export function Calendar({ enquiries, today }: { enquiries: Enquiry[]; today: string }) {
  const [year, month] = today.split('-').map(Number)
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  const first = new Date(Date.UTC(year, month - 1 + offset, 1))
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const lead = (first.getUTCDay() + 6) % 7
  const marked = new Set(enquiries.map((e) => dayKey(e.created_at)))
  const list = (selected ? enquiries.filter((e) => dayKey(e.created_at) === selected) : enquiries).slice(0, 3)
  const step = 'rounded-full bg-white/10 px-2.5 py-1 text-sm hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-orange'

  return (
    <section aria-labelledby="recent-enquiries" className="rounded-3xl bg-black p-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium">{MONTH.format(first)}</p>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" className={step} onClick={() => setOffset((o) => o - 1)}>‹</button>
          <button type="button" className={step} onClick={() => { setOffset(0); setSelected(null) }}>Today</button>
          <button type="button" aria-label="Next month" className={step} onClick={() => setOffset((o) => o + 1)}>›</button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center text-xs">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} aria-hidden="true" className="text-white/60">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const key = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1)).toISOString().slice(0, 10)
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected === key}
              aria-label={`${key}${marked.has(key) ? ', has enquiries' : ''}`}
              onClick={() => setSelected((s) => (s === key ? null : key))}
              className={`relative mx-auto size-7 rounded-full focus-visible:outline-2 focus-visible:outline-orange ${
                selected === key ? 'bg-white text-black' : key === today ? 'bg-orange text-black' : 'hover:bg-white/10'
              }`}
            >
              {i + 1}
              {marked.has(key) && <span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-orange ring-1 ring-black" />}
            </button>
          )
        })}
      </div>
      <h2 id="recent-enquiries" className="mt-4 text-sm !text-white">Recent enquiries</h2>
      {list.length === 0 ? (
        <p className="mt-2 text-xs text-white/70">{selected ? 'No enquiries on this day.' : 'No enquiries yet.'}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {list.map((e) => (
            <li key={e.id}>
              <Link href="/admin/enquiries" className="flex justify-between gap-2 rounded-xl bg-white px-3 py-1.5 text-xs text-black hover:bg-orange">
                <span className="min-w-0 truncate"><span className="font-medium">{e.name}</span> · {e.division} · {e.status}</span>
                <time dateTime={e.created_at} className="shrink-0">{SHORT.format(new Date(e.created_at))}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
