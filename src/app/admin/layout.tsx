import type { Metadata } from 'next'
import { geist } from '@/lib/fonts'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={geist.variable}>{children}</div>
}
