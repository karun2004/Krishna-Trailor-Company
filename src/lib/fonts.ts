import { Sora, Manrope, JetBrains_Mono, Archivo_Black, Geist } from 'next/font/google'

export const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
})

export const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

/** Single-weight heavy face for outlined hero type: static outlines, so no overlapping-contour artefacts when stroked. */
export const hero = Archivo_Black({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-archivo',
  display: 'swap',
})

export const fonts = { sora, manrope, mono, hero }

/** Admin panel only: applied by src/app/admin/layout.tsx. */
export const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
})
