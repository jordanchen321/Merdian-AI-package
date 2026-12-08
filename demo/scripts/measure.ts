import { chromium } from 'playwright'

async function main() {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1480, height: 920 } })
  await page.goto('http://localhost:3100', { waitUntil: 'networkidle' })
  const boxes = (await page.evaluate(`(() => {
    const out = []
    const main = document.querySelector('main')
    const row = main.firstElementChild
    const mid = row.children[1]
    out.push('mid: w=' + Math.round(mid.getBoundingClientRect().width) + ' scrollW=' + mid.scrollWidth)
    const walk = (el, depth) => {
      if (depth > 4) return
      for (const child of el.children) {
        const r = child.getBoundingClientRect()
        if (r.width > 1100) {
          out.push('  '.repeat(depth) + child.tagName + '.' + (child.className || '').slice(0, 60) + ' w=' + Math.round(r.width))
          walk(child, depth + 1)
        }
      }
    }
    walk(mid, 1)
    return out
  })()`)) as string[]
  console.log(boxes.join('\n'))
  await browser.close()
}
void main()
