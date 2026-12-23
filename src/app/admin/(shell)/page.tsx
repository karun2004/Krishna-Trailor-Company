import Image from 'next/image'
import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'
import { Calendar, type Enquiry } from '@/components/admin/dashboard/Calendar'
import { EnquiriesPerDay, FocusMap } from '@/components/admin/dashboard/Charts'
import { dayKey, heatmap, hourIST, perDay } from '@/components/admin/dashboard/data'
import { Timer } from '@/components/admin/dashboard/Timer'

type Stats = {
  counts: Record<'images' | 'projects' | 'equipment' | 'services' | 'enquiries', number>
  recent_uploads: { id: string; storage_path: string; alt: string | null; category: string; created_at: string }[]
}

const CARDS = [
  ['images', 'Images', '/admin/media'],
  ['projects', 'Projects', '/admin/projects'],
  ['equipment', 'Equipment', '/admin/fleet'],
  ['services', 'Services', '/admin/services'],
  ['enquiries', 'Enquiries', '/admin/enquiries'],
] as const

const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(iso))

export default async function AdminDashboard() {
  await requireAdmin()
  const supabase = await createServerClient()
  // RLS applies to all three. The calendar and charts use the newest 1000 rows of each.
  const [stats_, enquiries_, uploads_] = await Promise.all([
    supabase.rpc('admin_dashboard_stats'),
    supabase.from('enquiries').select('id,name,division,status,created_at').order('created_at', { ascending: false }).limit(1000),
    supabase.from('media_assets').select('created_at').order('created_at', { ascending: false }).limit(1000),
  ])
  if (stats_.error || !stats_.data || enquiries_.error || uploads_.error) throw new Error('Failed to load dashboard stats')
  const stats = stats_.data as Stats
  const enquiries = enquiries_.data as Enquiry[]

  const now = new Date()
  const hour = hourIST(now)
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <main className="mx-auto max-w-7xl space-y-4 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="relative flex min-h-96 sm:min-h-72 overflow-hidden rounded-3xl bg-[#17110f] p-6 text-white sm:p-8 xl:col-span-2">
          {/* Phones: photo sits under the text at its own ratio. Wider screens: it fills the card. */}
          <div className="absolute inset-x-0 bottom-0 aspect-video sm:top-0 sm:aspect-auto">
            <Image src="/images/admin-hero.jpg" alt="" fill priority sizes="(min-width: 1280px) 800px, 100vw" className="object-cover object-bottom" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#17110f] to-transparent to-40% sm:bg-gradient-to-r sm:from-black/80 sm:via-black/30 sm:to-transparent sm:to-60%" />
          </div>
          <div className="relative flex flex-col items-start">
            <p className="text-xs uppercase tracking-widest text-white/80">{greeting}</p>
            <h1 className="mt-2 max-w-52 !text-4xl !text-white">Move heavy things today</h1>
            <p className="mt-2 max-w-52 text-sm text-white/85">Enquiries, fleet and website content in one place.</p>
            <Link href="/" target="_blank" className="mt-4 rounded-full sm:mt-auto bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-orange">
              View website →
            </Link>
          </div>
        </div>
        <Calendar enquiries={enquiries} today={dayKey(now)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Timer />
        <EnquiriesPerDay data={perDay(enquiries.map((e) => e.created_at), 56, now)} className="lg:col-span-2" />
        <FocusMap grid={heatmap(uploads_.data.map((u) => u.created_at as string))}>
          {stats.recent_uploads.length === 0 ? (
            <p className="text-sm text-black/70">No uploads yet.</p>
          ) : (
            <ul className="divide-y divide-black/10">
              {stats.recent_uploads.map((u) => (
                <li key={u.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{u.alt || u.storage_path}</span>
                  <time dateTime={u.created_at} className="shrink-0 text-xs text-black/70">{fmt(u.created_at)}</time>
                </li>
              ))}
            </ul>
          )}
        </FocusMap>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-4">
        <dl className="flex flex-wrap gap-2">
          {CARDS.map(([key, label, href]) => (
            <div key={key} className="relative min-w-24 rounded-2xl bg-soft px-4 py-2 text-center hover:bg-orange/20">
              <dt className="order-2 text-xs text-black/70">
                <Link href={href} className="after:absolute after:inset-0">{label}</Link>
              </dt>
              <dd data-testid={`stat-${key}`} className="text-2xl font-semibold">{stats.counts[key]}</dd>
            </div>
          ))}
        </dl>
        <Link href="/admin/projects/new" className="rounded-full bg-black px-6 py-3 text-sm font-medium text-white hover:bg-orange hover:text-black">
          Add project →
        </Link>
      </div>
    </main>
  )
}
