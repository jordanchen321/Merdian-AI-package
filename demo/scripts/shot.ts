import { chromium } from 'playwright'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:3100'
const OUT = process.env.SHOT_DIR ?? 'shots'

async function main() {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1480, height: 920 } })
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.screenshot({ path: `${OUT}/01-home.png`, fullPage: false })

  const prompt = process.argv[2]
  if (prompt) {
    await page.getByRole('textbox', { name: /ask/i }).fill(prompt)
    await page.keyboard.press('Enter')
    await page.getByText('Changing the app…').waitFor({ state: 'detached', timeout: 90_000 })
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${OUT}/02-answer.png`, fullPage: false })

    await page.getByRole('button', { name: /advance playback/i }).click()
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${OUT}/03-tick.png`, fullPage: false })

    await page.getByRole('button', { name: 'Pipeline', exact: true }).click()
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${OUT}/04-inspector.png`, fullPage: false })
  }

  const overlay = await page.locator('nextjs-portal').count()
  console.log(overlay > 0 ? 'BUILD ERROR OVERLAY PRESENT' : 'no build error overlay')
  console.log(errors.length === 0 ? 'no console errors' : `console errors:\n${errors.join('\n')}`)
  await browser.close()
}

void main()
