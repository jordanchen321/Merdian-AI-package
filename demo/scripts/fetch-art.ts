import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { catalogTitles } from '../pipeline/data/catalog'

const OUT_DIR = join(process.cwd(), 'public', 'art')
const ARTWORK_MODULE = join(process.cwd(), 'pipeline', 'data', 'artwork.ts')
const CREDITS_JSON = join(OUT_DIR, 'credits.json')

const TVMAZE = 'https://api.tvmaze.com'
const COMMONS = 'https://commons.wikimedia.org/w/api.php'
const USER_AGENT = 'meridian-ui-demo/0.1 (portfolio demo, artwork resolver)'

const WIDTH = 1600
const MIN_SOURCE_WIDTH = 1200
const MIN_RATIO = 1.4
const MAX_WIDTH = 2600
const CANDIDATES = 20
const PAUSE_MS = 400
const RETRIES = 3

// Series resolve to their own key art through TVmaze, which is free and keyless and serves
// the images from its CDN. The generated module holds URLs, so no studio artwork is copied
// into this repo. Films and live events have no TVmaze entry and fall back to a freely
// licensed Wikimedia Commons photograph saved under public/art.
const SHOWS: Record<string, string> = {
  'andor-s3': 'Andor',
  'percy-s3': 'Percy Jackson and the Olympians',
  bluey: 'Bluey',
  mandalorian: 'The Mandalorian',
  'bear-s5': 'The Bear',
  'only-murders': 'Only Murders in the Building',
  shogun: 'Shogun',
  'phineas-ferb': 'Phineas and Ferb',
  'gravity-falls': 'Gravity Falls',
}

const PHOTOS: Record<string, string> = {
  'mnf-w14': 'NFL Pro Bowl football stadium',
  'heat-knicks': 'NBA All-Star basketball arena',
  'cfp-r1': 'football stadium crowd daytime',
}

type Artwork = {
  id: string
  backdrop: string
  poster: string
  source: string
  credit: string
}

async function main(): Promise<void> {
  mkdirSync(OUT_DIR, { recursive: true })
  const only = new Set(process.argv.slice(2))
  const wanted = only.size === 0 ? catalogTitles : catalogTitles.filter((title) => only.has(title.id))
  if (wanted.length === 0) throw new Error(`no catalog title matches ${[...only].join(', ')}`)

  const fresh: Artwork[] = []
  let failed = 0

  for (const title of wanted) {
    try {
      const art = await resolve(title.id)
      if (art === null) {
        console.log(`SKIP  ${title.id} — no show name and no photo query in this script`)
        failed += 1
        continue
      }
      fresh.push(art)
      console.log(`OK    ${title.id} — ${art.source} — ${art.credit}`)
    } catch (error) {
      console.log(`FAIL  ${title.id} — ${error instanceof Error ? error.message : String(error)}`)
      failed += 1
    }
    await pause(PAUSE_MS)
  }

  writeArtwork(merge(fresh))
  console.log(`\n${fresh.length} resolved, ${failed} failed. Wrote pipeline/data/artwork.ts`)
  process.exitCode = failed === 0 ? 0 : 1
}

async function resolve(id: string): Promise<Artwork | null> {
  const show = SHOWS[id]
  if (show !== undefined) return fromTvmaze(id, show)

  const query = PHOTOS[id]
  if (query !== undefined) return fromCommons(id, query)
  return null
}

async function fromTvmaze(id: string, show: string): Promise<Artwork> {
  const found = await getJson(`${TVMAZE}/singlesearch/shows?q=${encodeURIComponent(show)}`)
  if (!isRecord(found) || typeof found.id !== 'number') throw new Error(`TVmaze has no show called "${show}"`)

  const images = await getJson(`${TVMAZE}/shows/${found.id}/images`)
  if (!Array.isArray(images)) throw new Error('TVmaze returned no image list')

  const backdrop = widest(images, 'background')
  const poster = widest(images, 'poster')
  if (backdrop === null) throw new Error(`TVmaze has no background art for "${show}"`)

  return {
    id,
    backdrop,
    poster: poster ?? backdrop,
    source: 'TVmaze',
    credit: `${String(found.name ?? show)} on TVmaze`,
  }
}

function widest(images: readonly unknown[], kind: string): string | null {
  let best: { url: string; width: number } | null = null
  for (const image of images) {
    if (!isRecord(image) || image.type !== kind) continue
    const original = reach(image, ['resolutions', 'original'])
    if (!isRecord(original)) continue

    const url = typeof original.url === 'string' ? original.url : ''
    const width = typeof original.width === 'number' ? original.width : 0
    const height = typeof original.height === 'number' ? original.height : 0
    if (url === '' || width === 0 || width > MAX_WIDTH) continue
    if (kind === 'background' && height > 0 && width / height < MIN_RATIO) continue
    if (best === null || width > best.width) best = { url, width }
  }
  return best === null ? null : best.url
}

async function fromCommons(id: string, query: string): Promise<Artwork> {
  const url = new URL(COMMONS)
  url.search = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: '6',
    gsrlimit: String(CANDIDATES),
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: String(WIDTH),
    format: 'json',
  }).toString()

  const body = await getJson(url)
  const pages = reach(body, ['query', 'pages'])
  if (!isRecord(pages)) throw new Error(`Commons found nothing for "${query}"`)

  for (const page of Object.values(pages)) {
    if (!isRecord(page)) continue
    const info = Array.isArray(page.imageinfo) ? page.imageinfo[0] : undefined
    if (!isRecord(info)) continue

    const file = String(page.title ?? '')
    const thumburl = typeof info.thumburl === 'string' ? info.thumburl : ''
    const width = typeof info.width === 'number' ? info.width : 0
    const height = typeof info.height === 'number' ? info.height : 0
    if (!/\.jpe?g$/i.test(file) || thumburl === '' || width < MIN_SOURCE_WIDTH) continue
    if (height === 0 || width / height < MIN_RATIO) continue

    const meta = isRecord(info.extmetadata) ? info.extmetadata : {}
    const bytes = Buffer.from(await (await getWithRetry(thumburl)).arrayBuffer())
    writeFileSync(join(OUT_DIR, `${id}.jpg`), bytes)

    const author = stripTags(metaValue(meta, 'Artist')) || 'Unknown'
    const license = metaValue(meta, 'LicenseShortName') || 'see Commons'
    return {
      id,
      backdrop: `/art/${id}.jpg`,
      poster: `/art/${id}.jpg`,
      source: 'Wikimedia Commons',
      credit: `${file.replace(/^File:/, '')} — ${author} — ${license}`,
    }
  }
  throw new Error(`Commons found nothing landscape and large enough for "${query}"`)
}

function merge(fresh: readonly Artwork[]): Artwork[] {
  const held = new Map<string, Artwork>()
  if (existsSync(CREDITS_JSON)) {
    const stored: unknown = JSON.parse(readFileSync(CREDITS_JSON, 'utf8'))
    if (Array.isArray(stored)) {
      for (const art of stored) if (isArtwork(art)) held.set(art.id, art)
    }
  }
  for (const art of fresh) held.set(art.id, art)

  const live = new Set(catalogTitles.map((title) => title.id))
  for (const id of held.keys()) if (!live.has(id)) held.delete(id)

  return [...held.values()].sort((left, right) => left.id.localeCompare(right.id))
}

function writeArtwork(all: readonly Artwork[]): void {
  writeFileSync(CREDITS_JSON, `${JSON.stringify(all, null, 2)}\n`, 'utf8')

  const entries = all.map((art) => `  '${art.id}': { backdrop: '${art.backdrop}', poster: '${art.poster}' },`)
  const module = [
    '// Generated by scripts/fetch-art.ts. Do not edit by hand.',
    '//',
    '// Series art is served from the TVmaze CDN, which is free and keyless, so no studio',
    '// artwork is stored in this repo. Films and live events fall back to a freely licensed',
    '// photograph under public/art. public/art/CREDITS.md names the source of every image.',
    '',
    'export type TitleArtwork = { backdrop: string; poster: string }',
    '',
    'export const artwork: Record<string, TitleArtwork> = {',
    ...entries,
    '}',
    '',
  ].join('\n')
  writeFileSync(ARTWORK_MODULE, module, 'utf8')

  const rows = all.map((art) => `| \`${art.id}\` | ${art.source} | ${art.credit} |`)
  const credits = [
    '# Artwork credits',
    '',
    'Artwork is loaded at runtime from the CDN of each source. This demo stores no studio',
    'artwork and is unaffiliated with, and unendorsed by, any rights holder.',
    '',
    '- Series key art comes from [TVmaze](https://www.tvmaze.com), which is free and keyless.',
    '- Live events have no key art, so they use freely licensed Wikimedia Commons sport',
    '  photographs, which do not depict the specific fixtures they stand in for.',
    '',
    'The catalog itself is synthetic.',
    '',
    'Rerun `npx tsx scripts/fetch-art.ts` to refresh all of it, or pass ids to refresh those.',
    '',
    '| Title | Source | Credit |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n')
  writeFileSync(join(OUT_DIR, 'CREDITS.md'), credits, 'utf8')
}

async function getJson(url: URL | string): Promise<unknown> {
  return (await getWithRetry(url)).json()
}

async function getWithRetry(url: URL | string): Promise<Response> {
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(url, { headers: { 'user-agent': USER_AGENT } })
    if (response.ok) return response
    if (response.status !== 429 || attempt === RETRIES) throw new Error(`the server answered ${response.status}`)
    await pause(PAUSE_MS * attempt * 4)
  }
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function reach(value: unknown, path: readonly string[]): unknown {
  let current = value
  for (const key of path) {
    if (!isRecord(current)) return undefined
    current = current[key]
  }
  return current
}

function metaValue(meta: Record<string, unknown>, key: string): string {
  const entry = meta[key]
  if (!isRecord(entry)) return ''
  return typeof entry.value === 'string' ? entry.value : ''
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function isArtwork(value: unknown): value is Artwork {
  return isRecord(value) && typeof value.id === 'string' && typeof value.backdrop === 'string'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

void main()
