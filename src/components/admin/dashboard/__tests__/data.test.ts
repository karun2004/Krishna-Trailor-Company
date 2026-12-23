import { describe, expect, it } from 'vitest'
import { dayKey, heatmap, perDay } from '../data'

describe('dashboard bucketing', () => {
  it('uses the India date, not the UTC date', () => {
    expect(dayKey('2026-12-22T20:00:00Z')).toBe('2026-12-23')
  })
  it('counts per day, oldest first, with empty days', () => {
    const out = perDay(['2026-12-23T04:00:00Z', '2026-12-23T05:00:00Z', '2026-12-01T05:00:00Z'], 3, new Date('2026-12-23T06:00:00Z'))
    expect(out).toEqual([
      { key: '2026-12-21', count: 0 },
      { key: '2026-12-22', count: 0 },
      { key: '2026-12-23', count: 2 },
    ])
  })
  it('places a timestamp in its IST weekday and 3-hour slot', () => {
    // Monday 2026-12-21 10:30 IST
    expect(heatmap(['2026-12-21T05:00:00Z'])[3][0]).toBe(1)
  })
})
