import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'

import { catalogTitles, type CatalogTitle } from '../pipeline/data/catalog'

const OUT = join(process.cwd(), 'public', 'art')

/** Simple deterministic hash so each title gets the same motif every run. */
function seed(id: string): number {
  let value = 0
  for (const char of id) value = (value * 31 + char.charCodeAt(0)) % 100000
  return value
}

function motif(title: CatalogTitle, width: number, height: number): string {
  const rand = seed(title.id)
  const light = title.art[0]

  if (title.kind === 'live') {
    const lines = Array.from({ length: 7 }, (_, index) => {
      const y = (height / 7) * index + (rand % 20)
      return `<path d="M -50 ${y} Q ${width / 2} ${y - 90} ${width + 50} ${y + 40}" stroke="${light}" stroke-opacity="0.22" stroke-width="2" fill="none"/>`
    }).join('')
    return `${lines}<circle cx="${width * 0.78}" cy="${height * 0.34}" r="${height * 0.26}" fill="${light}" fill-opacity="0.10"/>`
  }

  if (title.genres.includes('Animation') || title.genres.includes('Family')) {
    return Array.from({ length: 9 }, (_, index) => {
      const cx = ((rand * (index + 3)) % width)
      const cy = ((rand * (index + 7)) % height)
      const r = 24 + ((rand * (index + 2)) % 70)
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${light}" fill-opacity="0.20"/>`
    }).join('')
  }

  if (title.genres.includes('Sci-Fi') || title.genres.includes('Fantasy')) {
    const rays = Array.from({ length: 10 }, (_, index) => {
      const x = (width / 10) * index
      return `<path d="M ${x} ${height} L ${width * 0.62} ${height * 0.18} L ${x + 60} ${height} Z" fill="${light}" fill-opacity="0.12"/>`
    }).join('')
    return `${rays}<circle cx="${width * 0.62}" cy="${height * 0.2}" r="${height * 0.1}" fill="${light}" fill-opacity="0.30"/>`
  }

  return Array.from({ length: 6 }, (_, index) => {
    const x = (width / 6) * index + (rand % 30)
    return `<rect x="${x}" y="${-20}" width="${26 + (rand % 40)}" height="${height + 40}" fill="${light}" fill-opacity="0.07" transform="rotate(12 ${x} ${height / 2})"/>`
  }).join('')
}

function poster(title: CatalogTitle, width: number, height: number, wordmarkSize: number, withText = true): string {
  const words = title.title.split(' ')
  const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words
  const text = lines
    .map(
      (line, index) =>
        `<tspan x="${width * 0.07}" dy="${index === 0 ? 0 : wordmarkSize * 1.02}">${escapeXml(line.toUpperCase())}</tspan>`
    )
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title.title)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${title.art[0]}"/>
      <stop offset="100%" stop-color="${title.art[1]}"/>
    </linearGradient>
    <linearGradient id="scrim" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#04070f" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#04070f" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#04070f" stop-opacity="0"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.07"/></feComponentTransfer>
      <feBlend in2="SourceGraphic" mode="overlay"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <g>${motif(title, width, height)}</g>
  ${withText ? `<rect width="${width}" height="${height}" fill="url(#scrim)"/>` : ''}
  <rect width="${width}" height="${height}" filter="url(#grain)" fill="transparent"/>
  ${withText ? `<text x="${width * 0.07}" y="${height * 0.6}" fill="#ffffff" font-family="Inter, Segoe UI, system-ui, sans-serif" font-size="${wordmarkSize}" font-weight="800" letter-spacing="-0.02em">${text}</text>
  <text x="${width * 0.07}" y="${height * 0.74}" fill="#ffffff" fill-opacity="0.65" font-family="Inter, Segoe UI, system-ui, sans-serif" font-size="${wordmarkSize * 0.3}" font-weight="600" letter-spacing="0.18em">${escapeXml(title.service.toUpperCase())}</text>` : ''}
</svg>`
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (char) =>
    char === '<' ? '&lt;' : char === '>' ? '&gt;' : char === '&' ? '&amp;' : char === "'" ? '&apos;' : '&quot;'
  )
}

mkdirSync(OUT, { recursive: true })
for (const title of catalogTitles) {
  writeFileSync(join(OUT, `${title.id}-tile.svg`), poster(title, 640, 360, 46), 'utf-8')
  writeFileSync(join(OUT, `${title.id}-hero.svg`), poster(title, 1600, 760, 0, false), 'utf-8')
}
console.log(`wrote ${catalogTitles.length * 2} files to public/art`)
