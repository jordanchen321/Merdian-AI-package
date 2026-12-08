import { chromium, type Page } from 'playwright'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:3100'
const TIMEOUT = 15_000

type Step = { name: string; run: (page: Page) => Promise<string | null> }

async function clickNav(page: Page, label: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('button', { name: label, exact: true }).click()
}

async function expectText(page: Page, text: string): Promise<string | null> {
  try {
    await page.getByText(text, { exact: false }).first().waitFor({ state: 'visible', timeout: TIMEOUT })
    return null
  } catch {
    return `never showed \`${text}\``
  }
}

async function expectCurrent(page: Page, label: string): Promise<string | null> {
  const button = page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('button', { name: label, exact: true })
  const current = await button.getAttribute('aria-current')
  return current === 'page' ? null : `${label} is not marked as the current page`
}

const STEPS: readonly Step[] = [
  {
    name: 'Watchlist opens a screen the browse screen does not have',
    run: async (page) => {
      await clickNav(page, 'Watchlist')
      return (await expectText(page, 'Saved for later')) ?? (await expectCurrent(page, 'Watchlist'))
    },
  },
  {
    name: 'Sport opens the live slate',
    run: async (page) => {
      await clickNav(page, 'Sport')
      return (await expectText(page, 'slate')) ?? (await expectCurrent(page, 'Sport'))
    },
  },
  {
    name: 'Home returns to browse',
    run: async (page) => {
      await clickNav(page, 'Home')
      return (await expectText(page, 'Continue watching')) ?? (await expectCurrent(page, 'Home'))
    },
  },
  {
    name: 'Search puts the cursor in the assistant input',
    run: async (page) => {
      await clickNav(page, 'Search')
      const focused = await page.evaluate(
        "document.activeElement instanceof HTMLInputElement && document.activeElement.getAttribute('aria-label')"
      )
      return focused === 'Ask about the streaming business' ? null : `focus landed on ${String(focused)}`
    },
  },
  {
    name: 'The rail collapses after a click but still opens for the keyboard',
    run: async (page) => {
      const nav = page.getByRole('navigation', { name: 'Primary' })
      const width = () => nav.evaluate((node) => Math.round(node.getBoundingClientRect().width))

      await clickNav(page, 'Watchlist')
      await page.mouse.move(900, 500)
      await page.waitForTimeout(500)
      const resting = await width()
      if (resting > 100) return `the rail stayed ${resting}px wide after the pointer left`

      await page.keyboard.press('Tab')
      await page.waitForTimeout(500)
      const focused = await width()
      if (focused < 200) return `keyboard focus left the rail at ${focused}px`

      await page.keyboard.press('Escape')
      await nav.evaluate((node) => (node.querySelector(':focus') as HTMLElement | null)?.blur())
      return null
    },
  },
  {
    name: 'A rail arrow pages the row and retires at the end',
    run: async (page) => {
      await clickNav(page, 'Home')
      const row = page.locator('section:has(> h3:text-is("Trending now")) div[class*="overflow-x-auto"]')
      await row.waitFor({ state: 'visible', timeout: TIMEOUT })
      const before = await row.evaluate((node) => node.scrollLeft)

      const right = page.getByRole('button', { name: 'Scroll Trending now right' })
      if ((await right.count()) === 0) return 'the row never offered a right arrow'
      await right.click()
      await page.waitForTimeout(600)

      const after = await row.evaluate((node) => node.scrollLeft)
      if (after <= before) return `the row did not move (scrollLeft stayed ${after})`

      const left = page.getByRole('button', { name: 'Scroll Trending now left' })
      return (await left.count()) > 0 ? null : 'no left arrow appeared after scrolling away from the start'
    },
  },
  {
    name: 'Ask Meridian closes and reopens the assistant',
    run: async (page) => {
      const dock = page.getByRole('heading', { name: 'Ask Meridian' })
      await clickNav(page, 'Ask Meridian')
      await dock.waitFor({ state: 'detached', timeout: TIMEOUT })
      await clickNav(page, 'Ask Meridian')
      await dock.waitFor({ state: 'visible', timeout: TIMEOUT })
      return null
    },
  },
]

async function main(): Promise<void> {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1480, height: 920 } })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto(BASE, { waitUntil: 'networkidle' })

  let failed = 0
  for (const step of STEPS) {
    let failure: string | null
    try {
      failure = await step.run(page)
    } catch (error) {
      failure = error instanceof Error ? error.message.split('\n')[0] ?? 'threw' : String(error)
    }
    if (failure === null) {
      console.log(`PASS  ${step.name}`)
    } else {
      failed += 1
      console.log(`FAIL  ${step.name} — ${failure}`)
    }
  }

  if (errors.length > 0) {
    failed += 1
    console.log(`FAIL  the page threw: ${errors.join(' | ')}`)
  }

  await browser.close()
  console.log(`\n${STEPS.length} nav checks, ${failed} failed`)
  process.exitCode = failed === 0 ? 0 : 1
}

void main()
