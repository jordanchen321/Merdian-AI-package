import { chromium } from 'playwright'

// What the browser actually downloads for one visit, and whether each image is the right
// size for the box it lands in. `npx tsx scripts/measure-page.ts` against a running server.
const BASE = process.env.SHOT_BASE ?? 'http://localhost:3100'
const HEAVIEST = 6
const SLOTS = 8

type Hit = { url: string; bytes: number; type: string }

async function main(): Promise<void> {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1480, height: 920 } })

  const hits: Hit[] = []
  page.on('response', (response) => {
    const type = response.headers()['content-type'] ?? ''
    if (!type.startsWith('image/')) return
    void response
      .body()
      .then((body) => hits.push({ url: response.url(), bytes: body.length, type }))
      .catch(() => undefined)
  })

  const started = Date.now()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  const idle = Date.now() - started

  const total = hits.reduce((sum, hit) => sum + hit.bytes, 0)
  console.log(`networkidle in ${idle} ms`)
  console.log(`${hits.length} images, ${kb(total)} KB total`)

  console.log(`\nheaviest ${HEAVIEST}:`)
  for (const hit of [...hits].sort((left, right) => right.bytes - left.bytes).slice(0, HEAVIEST)) {
    console.log(`  ${String(kb(hit.bytes)).padStart(5)} KB  ${hit.type.padEnd(10)} ${short(hit.url)}`)
  }

  const slots = await page.evaluate(
    (limit: number) =>
      [...document.images]
        .slice(0, limit)
        .map((image) => ({
          natural: `${image.naturalWidth}x${image.naturalHeight}`,
          shown: Math.round(image.clientWidth),
          waste: image.clientWidth === 0 ? 0 : Math.round(image.naturalWidth / image.clientWidth),
        })),
    SLOTS
  )

  console.log('\nsource size vs the slot it fills:')
  for (const slot of slots) {
    console.log(`  ${slot.natural.padEnd(11)} in ${String(slot.shown).padStart(5)}px  ${slot.waste}x wider than needed`)
  }

  await browser.close()
}

function kb(bytes: number): number {
  return Math.round(bytes / 1024)
}

function short(url: string): string {
  return url.length <= 96 ? url : `${url.slice(0, 93)}...`
}

void main()
