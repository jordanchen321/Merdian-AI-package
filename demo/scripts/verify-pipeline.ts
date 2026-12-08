import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import * as React from 'react'
import { isValidElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { ANTHROPIC_VERSION, CLAUDE_ENDPOINT, callClaude } from '../pipeline/claude'
import {
  CORNERS,
  DEFAULT_APPEARANCE,
  DENSITY,
  THEMES,
  appearanceVars,
  type Appearance,
  type ThemeMode,
} from '../pipeline/appearance'
import { demoDataset } from '../pipeline/data/demoDataset'
import { describeDataset } from '../pipeline/describeDataset'
import { generateUiTree } from '../pipeline/generateUiTree'
import { brokenPlan, mockPlans } from '../pipeline/mockPlanner'
import { COMPONENT_NAMES, registry, type ComponentName } from '../pipeline/registry'
import { renderUiTree } from '../pipeline/render'
import { SCREENS, buildScreen } from '../pipeline/screens'
import { isRecord, resolveDataPath } from '../pipeline/resolveDataPath'
import { buildSkillsPrompt } from '../pipeline/skills/buildSkillsPrompt'
import { validateUiTree } from '../pipeline/validate'

type Check = () => string | null | Promise<string | null>

// Next compiles the components with the automatic JSX runtime; tsx uses the classic
// one, which looks up `React` by name at render time.
Object.assign(globalThis, { React })

const RENDERED_VALUE: Record<string, string> = {
  viewer: 'A reluctant spy becomes the architect of a rebellion.',
  comedy: 'Only Murders in the Building',
  family: 'A blue heeler puppy turns an ordinary afternoon into an adventure.',
  live: 'Monday Night Football, Week 14',
}

const PATH_CASES: readonly { path: string; value?: unknown; reasonHas?: string }[] = [
  { path: 'featured.title', value: 'Andor' },
  { path: 'app.name', value: 'Meridian+' },
  { path: 'rails.live[0].title', value: 'Monday Night Football, Week 14' },
  { path: '$.rails.family[1].rating', value: 'TV-G' },
  { path: 'featured.subscriberTotal', reasonHas: 'subscriberTotal' },
  { path: 'rails.family[9].title', reasonHas: 'past the end' },
]

const CHECKS: readonly (readonly [string, Check])[] = [
  ['every mock tree validates and renders its data', checkMockTrees],
  ['the broken tree trips all three passes', checkBrokenTree],
  ['resolveDataPath walks keys, indices and misses', checkResolveDataPath],
  ['pick composes a rail from catalog ids, and bad picks fail', checkPick],
  ['every registry component validates and renders', checkEveryComponent],
  ['every nav screen builds and renders', checkScreens],
  ['describeDataset lists only paths that resolve', checkDescribeDataset],
  ['buildSkillsPrompt carries every registry component', checkSkillsPrompt],
  ['the Claude request body is built correctly', checkClaudeRequest],
  ['one repair call fixes a tree that failed validation', checkRepairCall],
  ['every theme supplies every variable the stylesheet reads', checkAppearance],
]

// The stylesheet reads custom properties that appearanceVars has to supply. Add a var to
// the CSS and forget a theme and nothing throws: the app just loses a colour on that
// theme only. This reads both sides and compares them.
function checkAppearance(): string | null {
  const css = readFileSync(join(process.cwd(), 'app', 'globals.css'), 'utf8')
  const read = new Set([...css.matchAll(/var\((--[a-z-]+)\)/g)].map((hit) => hit[1] as string))
  const rootBlock = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')))
  const atRoot = new Set([...rootBlock.matchAll(/(--[a-z-]+):/g)].map((hit) => hit[1] as string))

  for (const mode of Object.keys(THEMES) as ThemeMode[]) {
    const supplied = new Set(Object.keys(appearanceVars({ ...DEFAULT_APPEARANCE, mode })))
    for (const name of read) {
      if (!supplied.has(name) && !atRoot.has(name)) {
        return `the stylesheet reads ${name}, which the ${mode} theme does not supply and :root does not define`
      }
    }
  }

  const widths = new Set(Object.values(DENSITY).map((step) => step.tile))
  if (widths.size !== Object.keys(DENSITY).length) return 'two densities use the same tile width'

  const radii = new Set(Object.values(CORNERS).map((corner) => corner.tile))
  if (radii.size !== Object.keys(CORNERS).length) return 'two corner styles use the same tile radius'

  const themed: Appearance = { ...DEFAULT_APPEARANCE, mode: 'noir', density: 'cinematic' }
  const vars = appearanceVars(themed) as Record<string, string>
  if (vars['--bg'] !== THEMES.noir.bg) return 'the theme palette did not reach --bg'
  if (vars['--tile-w'] !== '340px') return `cinematic gave --tile-w ${String(vars['--tile-w'])}`
  return null
}

function checkMockTrees(): string | null {
  for (const [name, plan] of Object.entries(mockPlans)) {
    const expected = RENDERED_VALUE[name]
    if (expected === undefined) return `${name} has no expected rendered value in this script`

    const validated = validateUiTree(plan.tree, demoDataset)
    if (!validated.ok) {
      return `${name} failed validation: ${validated.issues.map((issue) => `${issue.nodePath} ${issue.message}`).join(' | ')}`
    }
    const element = renderUiTree(validated.tree, demoDataset)
    if (!isValidElement(element)) return `${name} rendered no React element`
    const markup = renderToStaticMarkup(element)
    if (!markup.includes(expected)) return `${name} markup is missing \`${expected}\`, so no dataPath reached the DOM`
    if (plan.assistantMessage.trim() === '') return `${name} has no assistant sentence`
  }
  return null
}

function checkBrokenTree(): string | null {
  const validated = validateUiTree(brokenPlan.tree, demoDataset)
  if (validated.ok) return 'the broken tree validated'
  for (const stage of ['shape', 'props', 'binding'] as const) {
    if (!validated.issues.some((issue) => issue.stage === stage)) {
      return `no ${stage} issue; got ${validated.issues.map((issue) => issue.stage).join(', ')}`
    }
  }
  const unlocated = validated.issues.find((issue) => !issue.nodePath.startsWith('root'))
  return unlocated === undefined ? null : `issue has no node path: ${unlocated.message}`
}

function checkResolveDataPath(): string | null {
  for (const expectation of PATH_CASES) {
    const resolved = resolveDataPath(demoDataset, expectation.path)
    if (expectation.reasonHas !== undefined) {
      if (resolved.ok) return `\`${expectation.path}\` resolved but should not have`
      if (!resolved.reason.includes(expectation.reasonHas)) {
        return `\`${expectation.path}\` gave the wrong reason: ${resolved.reason}`
      }
      continue
    }
    if (!resolved.ok) return `\`${expectation.path}\` did not resolve: ${resolved.reason}`
    if (resolved.value !== expectation.value) {
      return `\`${expectation.path}\` gave ${String(resolved.value)}, expected ${String(expectation.value)}`
    }
  }
  return null
}

const PICK_FAILURES: readonly { why: string; stage: string; messageHas: string; node: unknown }[] = [
  {
    why: 'an id that is not in the catalog',
    stage: 'binding',
    messageHas: 'not an id',
    node: { component: 'rail', pick: ['the-bear'], props: { label: 'Funny and short' } },
  },
  {
    why: 'a dataPath and a pick on one node',
    stage: 'shape',
    messageHas: 'names its data once',
    node: { component: 'rail', dataPath: 'rails.family', pick: ['bluey'], props: { label: 'Both' } },
  },
  {
    why: 'a pick on a layout node',
    stage: 'shape',
    messageHas: 'must not carry a pick',
    node: { component: 'card', pick: ['bluey'], props: { title: 'Card' } },
  },
  {
    why: 'a pick on a component that reads one title',
    stage: 'binding',
    messageHas: 'cannot read',
    node: { component: 'hero', pick: ['bluey'], props: { eyebrow: 'Tonight' } },
  },
  {
    why: 'an empty pick',
    stage: 'shape',
    messageHas: 'at least one',
    node: { component: 'rail', pick: [], props: { label: 'Nothing' } },
  },
]

function pickTree(node: unknown): unknown {
  return {
    title: 'Pick check',
    summary: 'One node, bound by pick.',
    root: { component: 'stack', children: [node] },
  }
}

function checkPick(): string | null {
  const ids = ['only-murders', 'bluey', 'shogun']
  const validated = validateUiTree(
    pickTree({ component: 'rail', pick: ids, props: { label: 'Picked' } }),
    demoDataset
  )
  if (!validated.ok) {
    return `a valid pick failed: ${validated.issues.map((issue) => issue.message).join(' | ')}`
  }

  const railNode = validated.tree.root.children[0]
  if (railNode?.pick === null || railNode?.pick === undefined) return 'the validated node lost its pick'
  if (railNode.dataPath !== null) return 'a picked node also carries a dataPath'

  const element = renderUiTree(validated.tree, demoDataset)
  if (!isValidElement(element)) return 'the picked tree rendered no React element'
  const markup = renderToStaticMarkup(element)

  const positions = ['Only Murders in the Building', 'Bluey', 'Shogun'].map((name) => markup.indexOf(name))
  if (positions.some((at) => at < 0)) return 'a picked title never reached the DOM'
  if (positions[0]! > positions[1]! || positions[1]! > positions[2]!) {
    return 'the picked titles reached the DOM out of order'
  }
  if (markup.includes('Andor')) return 'the picked rail rendered a title that was not picked'

  for (const failure of PICK_FAILURES) {
    const result = validateUiTree(pickTree(failure.node), demoDataset)
    if (result.ok) return `${failure.why} validated, and should not have`
    const matched = result.issues.find(
      (issue) => issue.stage === failure.stage && issue.message.includes(failure.messageHas)
    )
    if (matched === undefined) {
      const seen = result.issues.map((issue) => `[${issue.stage}] ${issue.message}`).join(' | ')
      return `${failure.why} gave the wrong issue: ${seen}`
    }
  }
  return null
}

type Sample = { props?: Record<string, unknown>; dataPath?: string; pick?: string[]; expect: string }

// One sample per registry entry, so adding a component without proving it renders fails here.
const SAMPLES: Record<ComponentName, Sample> = {
  stack: { expect: 'Sample heading' },
  grid: { expect: 'Sample heading' },
  card: { props: { title: 'Sample card' }, expect: 'Sample card' },
  heading: { props: { text: 'Sample heading', level: 2 }, expect: 'Sample heading' },
  text: { props: { text: 'Sample sentence.' }, expect: 'Sample sentence.' },
  badge: { props: { text: 'Sample badge' }, expect: 'Sample badge' },
  callout: { props: { title: 'Sample callout', text: 'Why it matters.' }, expect: 'Sample callout' },
  divider: { expect: '<hr' },
  hero: { dataPath: 'featured', props: { eyebrow: 'Featured' }, expect: 'Andor' },
  rail: { dataPath: 'rails.trending', props: { label: 'Trending' }, expect: 'Trending' },
  posterTile: { dataPath: 'catalog[0]', expect: 'Andor' },
  list: { dataPath: 'rails.trending', props: { field: 'title' }, expect: 'Andor' },
  spotlight: { dataPath: 'catalog[0]', props: { reason: 'Because you finished' }, expect: 'Because you finished' },
  timeBudget: {
    pick: ['bluey', 'bear-s5'],
    props: { minutes: 45, label: 'Fits before bed' },
    expect: 'Fits before bed',
  },
  compare: { pick: ['bluey', 'shogun'], props: { label: 'Side by side' }, expect: 'Side by side' },
  schedule: { dataPath: 'rails.live', props: { label: 'Tonight' }, expect: 'Tonight' },
  ratingNote: { dataPath: 'catalog[3]', props: { note: 'Gentle throughout.' }, expect: 'Gentle throughout.' },
}

function sampleNode(name: ComponentName, sample: Sample): unknown {
  const node: Record<string, unknown> = { component: name, props: sample.props ?? {} }
  if (sample.dataPath !== undefined) node.dataPath = sample.dataPath
  if (sample.pick !== undefined) node.pick = sample.pick
  if (registry[name].kind === 'layout') {
    node.children = [{ component: 'heading', props: { text: 'Sample heading', level: 2 } }]
  }
  return node
}

function checkEveryComponent(): string | null {
  const missing = COMPONENT_NAMES.filter((name) => SAMPLES[name] === undefined)
  if (missing.length > 0) return `no sample tree for ${missing.join(', ')}`

  for (const name of COMPONENT_NAMES) {
    const sample = SAMPLES[name]
    const validated = validateUiTree(
      {
        title: `${name} sample`,
        summary: `One ${name} node, rendered on its own.`,
        root: { component: 'stack', children: [sampleNode(name, sample)] },
      },
      demoDataset
    )
    if (!validated.ok) {
      return `${name} failed validation: ${validated.issues.map((issue) => issue.message).join(' | ')}`
    }

    const element = renderUiTree(validated.tree, demoDataset)
    if (!isValidElement(element)) return `${name} rendered no React element`
    const markup = renderToStaticMarkup(element)
    if (!markup.includes(sample.expect)) {
      return `${name} rendered without \`${sample.expect}\`, so it drew nothing of its own`
    }
  }
  return null
}

const SCREEN_EXPECTS: Record<string, string> = {
  browse: 'Continue watching',
  watchlist: 'Saved for later',
  // React escapes the apostrophe in the rendered label, so match the part that survives.
  sport: 'slate',
}

function checkScreens(): string | null {
  if (SCREENS.length === 0) return 'the nav has no screens'

  for (const screen of SCREENS) {
    const expected = SCREEN_EXPECTS[screen.id]
    if (expected === undefined) return `${screen.id} has no expected text in this script`

    let tree
    try {
      tree = buildScreen(screen.id, demoDataset)
    } catch (error) {
      return `${screen.id} did not build: ${error instanceof Error ? error.message : String(error)}`
    }

    const element = renderUiTree(tree, demoDataset)
    if (!isValidElement(element)) return `${screen.id} rendered no React element`
    const markup = renderToStaticMarkup(element)
    if (!markup.includes(expected)) return `${screen.id} rendered without \`${expected}\``
    if (screen.label.trim() === '') return `${screen.id} has no nav label`
  }
  return null
}

function checkDescribeDataset(): string | null {
  const catalog = describeDataset(demoDataset)
  if (!catalog.includes('featured.title')) return 'the catalog is missing featured.title'
  if (catalog.includes('featured.subscriberTotal')) {
    return 'the catalog lists featured.subscriberTotal, which does not exist'
  }

  for (const line of catalog.split('\n')) {
    const path = line.split(' ')[0] ?? ''
    const resolved = resolveDataPath(demoDataset, path)
    if (!resolved.ok) return `the catalog lists \`${path}\`, which does not resolve: ${resolved.reason}`
  }
  return null
}

function checkSkillsPrompt(): string | null {
  const prompt = buildSkillsPrompt(demoDataset)
  const missing = COMPONENT_NAMES.filter((name) => !prompt.includes(`\`${name}\``))
  if (missing.length > 0) return `the prompt never names ${missing.join(', ')}`
  if (!prompt.includes('featured.title')) return 'the prompt carries no dataset catalog'
  if (!prompt.includes('Hard rules')) return 'the prompt carries no handwritten rules'
  if (!prompt.includes('Title catalog')) return 'the prompt carries no title catalog, so pick has no ids'
  for (const title of demoDataset.catalog) {
    if (!prompt.includes(`\`${title.id}\``)) return `the title catalog never names \`${title.id}\``
  }
  return null
}

async function checkClaudeRequest(): Promise<string | null> {
  const realFetch = globalThis.fetch
  const realKey = process.env.ANTHROPIC_API_KEY
  const realModel = process.env.ANTHROPIC_MODEL
  const seen: { url: string; init: RequestInit | undefined }[] = []

  process.env.ANTHROPIC_API_KEY = 'verify-script-placeholder'
  process.env.ANTHROPIC_MODEL = 'claude-sonnet-5-5'
  globalThis.fetch = async (url, init) => {
    seen.push({ url: String(url), init })
    const text = ['```json', JSON.stringify(mockPlans.viewer.tree), '```'].join('\n')
    return new Response(JSON.stringify({ content: [{ type: 'text', text }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  try {
    const answer = await callClaude({
      data: demoDataset,
      messages: [{ role: 'user', content: 'how is playback holding up' }],
    })
    if (!answer.ok) return `the call failed: ${answer.error}`
    if (seen.length !== 1) return `expected one request, saw ${seen.length}`

    const call = seen[0]
    if (call === undefined) return 'no request was recorded'
    if (call.url !== CLAUDE_ENDPOINT) return `posted to ${call.url}`
    const init = call.init
    if (init === undefined) return 'the request carried no init'
    if (init.method !== 'POST') return `used method ${String(init.method)}`

    const headers = new Headers(init.headers)
    if (headers.get('x-api-key') !== 'verify-script-placeholder') return 'x-api-key is missing'
    if (headers.get('anthropic-version') !== ANTHROPIC_VERSION) return 'anthropic-version is missing'
    if (headers.get('content-type') !== 'application/json') return 'content-type is missing'

    const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : null
    if (!isRecord(body)) return 'the body is not a JSON object'
    const sent = body
    if (sent.model !== 'claude-sonnet-5-5') return `sent model ${String(sent.model)}`
    if (sent.max_tokens !== 4000) return `sent max_tokens ${String(sent.max_tokens)}`
    if (!Array.isArray(sent.messages) || sent.messages.length !== 1) return 'the body carries no single user message'

    const system = typeof sent.system === 'string' ? sent.system : ''
    const missing = COMPONENT_NAMES.filter((name) => !system.includes(`\`${name}\``))
    if (missing.length > 0) return `the system prompt never names ${missing.join(', ')}`
    if (!system.includes('featured.title')) return 'the system prompt carries no dataset catalog'

    const fenced = validateUiTree(answer.json, demoDataset)
    return fenced.ok ? null : 'the fenced answer did not parse back into a valid tree'
  } finally {
    globalThis.fetch = realFetch
    restore('ANTHROPIC_API_KEY', realKey)
    restore('ANTHROPIC_MODEL', realModel)
  }
}

async function checkRepairCall(): Promise<string | null> {
  const realFetch = globalThis.fetch
  const realKey = process.env.ANTHROPIC_API_KEY
  const answers = [brokenPlan.tree, mockPlans.live.tree]
  const sent: string[] = []

  process.env.ANTHROPIC_API_KEY = 'verify-script-placeholder'
  globalThis.fetch = async (_url, init) => {
    sent.push(typeof init?.body === 'string' ? init.body : '')
    const tree = answers[Math.min(sent.length - 1, answers.length - 1)]
    return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(tree) }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  try {
    const result = await generateUiTree({ request: 'how is playback holding up', data: demoDataset })
    if (sent.length !== 2) return `expected exactly two model calls, saw ${sent.length}`
    if (!result.ok) return `the repaired tree still failed: ${result.issues.length} issues`
    if (!result.repaired) return 'repaired stayed false after a repair fixed the tree'
    if (result.source !== 'claude') return `source was ${result.source}`

    const body: unknown = JSON.parse(sent[1] ?? '{}')
    if (!isRecord(body) || !Array.isArray(body.messages)) return 'the repair call sent no messages'
    const roles = body.messages.map((turn) => (isRecord(turn) ? String(turn.role) : '?')).join(' ')
    if (roles !== 'user assistant user') return `the repair turns were ${roles}`
    const repairText = JSON.stringify(body.messages)
    if (!repairText.includes('featured.subscriberTotal')) {
      return 'the repair call never names the binding issue'
    }
    if (!repairText.includes('gauge')) return 'the repair call never sends back the previous tree'
    return null
  } finally {
    globalThis.fetch = realFetch
    restore('ANTHROPIC_API_KEY', realKey)
  }
}

function restore(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
}

async function main(): Promise<void> {
  let failed = 0
  for (const [name, check] of CHECKS) {
    const failure = await check()
    if (failure === null) {
      console.log(`PASS  ${name}`)
    } else {
      failed += 1
      console.log(`FAIL  ${name} — ${failure}`)
    }
  }
  console.log(`\n${CHECKS.length} checks, ${failed} failed`)
  process.exitCode = failed === 0 ? 0 : 1
}

void main()
