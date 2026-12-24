/**
 * Copy site content (rows + uploaded media files) from the local Supabase to the live one.
 *
 *   pnpm copy-content                    dry run: reports what would change, writes nothing
 *   pnpm copy-content --apply            add rows and files that are missing on live
 *   pnpm copy-content --apply --update   also overwrite live rows that differ from local
 *
 * Source: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (.env.local).
 * Target: LIVE_SUPABASE_URL + LIVE_SUPABASE_SERVICE_ROLE_KEY (.env.live.local, gitignored).
 * Never deletes anything. Never touches enquiries, profiles or user accounts.
 */
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

type Row = Record<string, unknown>

/** In foreign-key order. `key` identifies the same row on both sides when the ids differ. */
const TABLES: { name: string; key: string[] }[] = [
  { name: 'business_divisions', key: ['slug'] },
  { name: 'media_assets', key: ['storage_path'] },
  { name: 'services', key: ['slug'] },
  { name: 'fleet_items', key: ['slug'] },
  { name: 'projects', key: ['slug'] },
  { name: 'gallery_albums', key: ['slug'] },
  { name: 'project_images', key: ['project_id', 'media_id', 'phase'] },
  { name: 'gallery_album_media', key: ['album_id', 'media_id'] },
  { name: 'timeline_milestones', key: ['year', 'title'] },
  { name: 'testimonials', key: ['author_name', 'quote'] },
  { name: 'faqs', key: ['question'] },
  { name: 'client_logos', key: ['name'] },
  { name: 'office_locations', key: ['name'] },
  { name: 'page_content', key: ['page_key', 'block_key'] },
  { name: 'seo_metadata', key: ['page_key'] },
  { name: 'site_settings', key: ['key'] },
]

const PAGE_SIZE = 1000

function connect(urlVar: string, keyVar: string): { url: string; db: SupabaseClient } {
  const url = process.env[urlVar]?.trim().replace(/\/+$/, '')
  const key = process.env[keyVar]?.trim()
  if (!url || !key) throw new Error(`${urlVar} and ${keyVar} must be set.`)
  return { url, db: createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } }) }
}

async function readAll(db: SupabaseClient, table: string, side: string): Promise<Row[]> {
  const { data, error } = await db.from(table).select('*').limit(PAGE_SIZE)
  if (error) throw new Error(`Cannot read ${table} on ${side}: ${error.message}`)
  if (data.length === PAGE_SIZE) throw new Error(`${table} on ${side} has ${PAGE_SIZE}+ rows; this script does not paginate.`)
  return data as Row[]
}

/** Swap local ids for live ids, including ids nested inside JSON content. */
function remap(value: unknown, ids: Map<string, string>): unknown {
  if (typeof value === 'string') return ids.get(value) ?? value
  if (Array.isArray(value)) return value.map((v) => remap(v, ids))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, remap(v, ids)]))
  }
  return value
}

const withoutMeta = (row: Row) =>
  Object.fromEntries(Object.entries(row).filter(([k]) => !['id', 'created_at', 'updated_at'].includes(k)))

async function main() {
  const { values } = parseArgs({ options: { apply: { type: 'boolean' }, update: { type: 'boolean' } } })
  const { apply = false, update = false } = values

  const local = connect('NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY')
  const live = connect('LIVE_SUPABASE_URL', 'LIVE_SUPABASE_SERVICE_ROLE_KEY')
  if (local.url === live.url) throw new Error('Source and target are the same project.')

  console.log(`From: ${local.url}\nTo:   ${live.url}\n${apply ? 'APPLYING' : 'DRY RUN (nothing is written)'}\n`)

  // Read both sides first, so a missing table or a bad key stops the run before any write.
  const source = new Map<string, Row[]>()
  const target = new Map<string, Row[]>()
  for (const { name } of TABLES) {
    source.set(name, await readAll(local.db, name, 'local'))
    target.set(name, await readAll(live.db, name, 'live'))
  }

  // Files first: a media row must never point at a file that is not there.
  let uploaded = 0
  for (const asset of source.get('media_assets')!) {
    const bucket = asset.bucket as string
    const path = asset.storage_path as string
    const { data: exists } = await live.db.storage.from(bucket).exists(path)
    if (exists) continue
    uploaded++
    if (!apply) continue
    const file = await local.db.storage.from(bucket).download(path)
    if (file.error) throw new Error(`Cannot download ${path}: ${file.error.message}`)
    const { error } = await live.db.storage.from(bucket).upload(path, file.data, { contentType: asset.mime_type as string })
    if (error) throw new Error(`Cannot upload ${path}: ${error.message}`)
  }
  console.log(`${'files'.padEnd(22)} ${uploaded} to upload`)

  const ids = new Map<string, string>() // local id -> live id
  // business_divisions and media_assets reference each other: set division heroes after media exists.
  const heroes: { id: string; hero_media_id: string }[] = []

  for (const { name, key } of TABLES) {
    const existing = target.get(name)!
    let added = 0
    let changed = 0
    let same = 0
    let kept = 0

    for (const original of source.get(name)!) {
      const row = remap(original, ids) as Row
      if (original.id) row.id = original.id
      const match =
        existing.find((t) => row.id && t.id === row.id) ?? existing.find((t) => key.every((k) => t[k] === row[k]))
      if (match?.id) ids.set(original.id as string, match.id as string)

      const differs = match && !isDeepStrictEqual(withoutMeta(row), withoutMeta(match))
      if (match && !differs) same++
      else if (match && !update) kept++
      else if (match) changed++
      else added++

      if (!apply || (match && (!differs || !update))) continue

      const payload = match ? withoutMeta(row) : { ...row }
      if (name === 'business_divisions' && row.hero_media_id) {
        heroes.push({ id: (match?.id ?? row.id) as string, hero_media_id: row.hero_media_id as string })
        delete payload.hero_media_id
      }
      const column = match?.id ? 'id' : key[0]
      const { error } = match
        ? await live.db.from(name).update(payload).eq(column, match[column] as string)
        : await live.db.from(name).insert(payload)
      if (error) throw new Error(`${name} (${key.map((k) => row[k]).join(' / ')}): ${error.message}`)
    }

    console.log(`${name.padEnd(22)} ${added} to add, ${changed} to overwrite, ${kept} differ but kept, ${same} identical`)
  }

  for (const { id, hero_media_id } of heroes) {
    const mediaId = ids.get(hero_media_id) ?? hero_media_id
    const { error } = await live.db.from('business_divisions').update({ hero_media_id: mediaId }).eq('id', id)
    if (error) throw new Error(`business_divisions hero image: ${error.message}`)
  }

  console.log(apply ? '\nDone.' : '\nDry run only. Add --apply to write; add --update to also overwrite differing rows.')
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
