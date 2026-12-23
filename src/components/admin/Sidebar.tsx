'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

const ICONS = {
  grid: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z',
  inbox: 'M3 11l2-7h10l2 7v5H3zM3 11h4l1 2h4l1-2h4',
  image: 'M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4',
  layers: 'M10 3l7 4-7 4-7-4zM3 11l7 4 7-4',
  truck: 'M2 6h9v8H2zM11 9h4l3 3v2h-7M5 16h.01M14 16h.01',
  doc: 'M5 3h7l3 3v11H5zM8 9h4M8 12h4',
  star: 'M10 3l2 4.5 5 .5-3.7 3.3 1 5-4.3-2.5-4.3 2.5 1-5L3 8l5-.5z',
  help: 'M10 17a7 7 0 100-14 7 7 0 000 14zM8 8a2 2 0 113 1.7c-.7.4-1 .8-1 1.6M10 14h.01',
  pin: 'M10 17s5-4.6 5-9a5 5 0 00-10 0c0 4.4 5 9 5 9zM10 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  gear: 'M4 6h12M4 14h12M8 4v4M12 12v4',
} as const

const GROUPS: { title: string; items: [href: string, label: string, icon: keyof typeof ICONS][] }[] = [
  { title: 'Overview', items: [['/admin', 'Dashboard', 'grid'], ['/admin/enquiries', 'Enquiries', 'inbox']] },
  { title: 'Business', items: [['/admin/divisions', 'Divisions', 'layers'], ['/admin/services', 'Services', 'doc'], ['/admin/fleet', 'Fleet', 'truck'], ['/admin/projects', 'Projects', 'layers'], ['/admin/clients', 'Clients', 'star'], ['/admin/offices', 'Offices', 'pin']] },
  { title: 'Content', items: [['/admin/media', 'Media', 'image'], ['/admin/page-images', 'Page images', 'image'], ['/admin/gallery', 'Gallery', 'image'], ['/admin/homepage', 'Homepage', 'grid'], ['/admin/sections', 'Sections', 'doc'], ['/admin/timeline', 'Timeline', 'doc'], ['/admin/testimonials', 'Testimonials', 'star'], ['/admin/faqs', 'FAQs', 'help']] },
  { title: 'Site', items: [['/admin/settings', 'Settings', 'gear'], ['/admin/seo', 'SEO', 'gear']] },
]

/**
 * Fixed sidebar at >= md; below md a drawer opened by the header toggle.
 * Escape closes the drawer and returns focus to the toggle.
 */
export function Sidebar({ signOut, email }: { signOut: () => Promise<void>; email: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-soft px-4 sm:px-6 md:pl-[17.5rem]">
        <div className="flex items-center gap-3">
          <button
            ref={toggleRef}
            type="button"
            aria-label="Navigation menu"
            aria-expanded={open}
            aria-controls="admin-nav"
            onClick={() => setOpen((o) => !o)}
            className="rounded p-2 text-navy hover:bg-soft focus-visible:outline-2 focus-visible:outline-orange md:hidden"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </button>
          <span className="font-semibold md:hidden">KTC Admin</span>
        </div>
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-black text-sm font-medium uppercase text-white">{email.charAt(0)}</span>
          <span className="hidden text-sm text-black/70 sm:inline">{email}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="px-4 py-2 focus-visible:outline-2 focus-visible:outline-orange"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {open && (
        <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={close} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto bg-soft text-black transition-transform md:z-40 md:translate-x-0 ${
          open ? 'translate-x-0 shadow-xl md:shadow-none' : '-translate-x-full invisible md:visible'
        }`}
      >
        <div className="flex h-16 items-center gap-2 px-6 text-lg font-semibold">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-orange text-sm">K</span>
          KTC Admin
        </div>
        <nav id="admin-nav" aria-label="Admin sections" className="px-3 pb-6">
          {GROUPS.map((group) => (
            <div key={group.title} className="mt-3 first:mt-0">
              <p className="px-4 pb-1 text-xs text-black/70">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map(([href, label, icon]) => {
                  const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-orange ${
                          active ? 'bg-black text-white' : 'text-black/75 hover:bg-white'
                        }`}
                      >
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d={ICONS[icon]} />
                        </svg>
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}
