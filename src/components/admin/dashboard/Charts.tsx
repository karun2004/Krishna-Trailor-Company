import { Card } from './Card'

const LABEL = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const label = (key: string) => LABEL.format(new Date(`${key}T00:00:00Z`))

export function EnquiriesPerDay({ data, className }: { data: { key: string; count: number }[]; className?: string }) {
  const total = data.reduce((n, d) => n + d.count, 0)
  const max = Math.max(1, ...data.map((d) => d.count))
  const step = 600 / data.length
  const y = (n: number) => 140 - (n / max) * 120
  return (
    <Card id="per-day" title="Enquiries per day" sub={`${total} in the last ${data.length} days`} className={className}>
      <svg role="img" aria-label={`Enquiries per day, last ${data.length} days: ${total} total, busiest day ${total ? max : 0}`} viewBox="-20 0 640 165" className="mt-4 w-full">
        {[...new Set([0, Math.ceil(max / 2), max])].map((n) => (
          <g key={n}>
            <line x1="0" x2="600" y1={y(n)} y2={y(n)} stroke="#101010" opacity="0.08" />
            <text x="-6" y={y(n) + 3} textAnchor="end" fontSize="10" fill="#555">{n}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <rect key={d.key} x={i * step + 2} width={step - 4} y={d.count ? y(d.count) : 137} height={d.count ? 140 - y(d.count) : 3} rx="3" fill={d.count ? '#F28C28' : '#e4e5e8'}>
            <title>{`${label(d.key)}: ${d.count}`}</title>
          </rect>
        ))}
        <polyline fill="none" stroke="#101010" strokeWidth="1.5" points={data.map((d, i) => `${i * step + step / 2},${y(d.count)}`).join(' ')} />
        {data.map((d, i) => (i % 7 === (data.length - 1) % 7 ? <text key={d.key} x={i * step + step / 2} y="158" textAnchor="middle" fontSize="10" fill="#555">{label(d.key)}</text> : null))}
      </svg>
    </Card>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Dot matrix of upload times: darker dot, more uploads in that weekday and 3-hour slot. */
export function FocusMap({ grid, children }: { grid: number[][]; children: React.ReactNode }) {
  const max = Math.max(1, ...grid.flat())
  return (
    <Card id="recent-uploads" title="Recent uploads" sub="Focus map: when media was added (India time)" className="lg:col-span-3">
      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-80 text-center text-xs text-black/70">
            <tbody>
              {grid.map((row, slot) => (
                <tr key={slot}>
                  <th scope="row" className="pr-2 text-right !font-normal">{slot * 3}h</th>
                  {row.map((n, day) => (
                    <td key={day} title={`${DAYS[day]} ${slot * 3}h: ${n}`} className="py-1">
                      <span className="mx-auto block size-3 rounded-full" style={{ background: n ? '#F28C28' : '#e4e5e8', opacity: n ? 0.35 + (0.65 * n) / max : 1 }} />
                      <span className="sr-only">{n}</span>
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td />
                {DAYS.map((d) => <th key={d} scope="col" className="pt-1 !font-normal">{d}</th>)}
              </tr>
            </tbody>
          </table>
        </div>
        {children}
      </div>
    </Card>
  )
}
