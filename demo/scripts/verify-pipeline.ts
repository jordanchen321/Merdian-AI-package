import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import * as React from 'react'
import { isValidElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { ANTHROPIC_VERSION, CLAUDE_ENDPOINT, callClaudeTools } from '../pipeline/claude'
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
import { brokenTurn, mockTurns } from '../pipeline/mockTools'
import { applyToolCalls } from '../pipeline/tools/applyToolCalls'
import { DEFAULT_APP_STATE, homeTree } from '../pipeline/tools/appState'
import { toJsonSchema } from '../pipeline/tools/jsonSchema'
import { TOOLS, TOOL_NAMES, toolDefinitions } from '../pipeline/tools/tools'
import { COMPONENT_NAMES, registry, type ComponentName } from '../pipeline/registry'
import { renderUiTree } from '../pipeline/render'
import { SCREENS, buildScreen } from '../pipeline/screens'
import { isRecord, resolveDataPath } from '../pipeline/resolveDataPath'
import { buildSkillsPrompt, buildToolsPrompt } from '../pipeline/skills/buildSkillsPrompt'
import { validateUiTree } from '../pipeline/validate'

type Check = () => string | null | Promise<string | null>

// Next compiles the components with the automatic JSX runtime; tsx uses the classic
// one, which looks up `React` by name at render time.
Object.assign(globalThis, { React })

// One string per offline turn that can only reach the DOM if a binding resolved, so the
// check proves data arrived rather than that something rendered.
const RENDERED_VALUE: Record<string, string> = {
  comedy: 'Only Murders in the Building',
  family: 'Bluey',
  live: 'Monday Night Football',
  time: 'What fits before bed',
  look: 'Continue watching',
  viewer: 'Trending now',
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
  ['every offline turn applies, rebuilds and renders', checkMockTurns],
  ['calls built to fail are caught, each at its own call', checkBrokenCalls],
  ['the schema Claude is given matches the one that checks it', checkToolSchemas],
  ['nothing the route handler reads is a client module', checkServerModules],
  ['resolveDataPath walks keys, indices and misses', checkResolveDataPath],
  ['pick composes a rail from catalog ids, and bad picks fail', checkPick],
  ['every registry component validates and renders', checkEveryComponent],
  ['every nav screen builds and renders', checkScreens],
  ['describeDataset lists only paths that resolve', checkDescribeDataset],
  ['buildSkillsPrompt carries every registry component', checkSkillsPrompt],
  ['the Claude request body is built correctly', checkClaudeRequest],
  ['tool results go back, and a rejected call is corrected', checkToolResultRound],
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

function checkMockTurns(): string | null {
  for (const [name, build] of Object.entries(mockTurns)) {
    const turn = build()
    if (turn.say.trim() === '') return `${name} has no assistant sentence`
    if (turn.calls.length === 0) return `${name} calls no tools`

    const { state, applied, issues } = applyToolCalls(turn.calls, DEFAULT_APP_STATE)
    const rejected = applied.filter((call) => !call.ok)
    if (rejected.length > 0) {
      return `${name}: ${rejected.map((call) => `${call.name} — ${call.detail}`).join(' | ')}`
    }
    if (issues.length > 0) return `${name} raised ${issues.length} issue(s)`

    const validated = validateUiTree(homeTree(state.home, demoDataset), demoDataset)
    if (!validated.ok) {
      return `${name} rebuilt a screen that fails validation: ${validated.issues
        .map((issue) => `${issue.nodePath} ${issue.message}`)
        .join(' | ')}`
    }

    const element = renderUiTree(validated.tree, demoDataset)
    if (!isValidElement(element)) return `${name} rendered no React element`
    const expected = RENDERED_VALUE[name]
    if (expected === undefined) return `${name} has no expected rendered value in this script`
    const markup = renderToStaticMarkup(element)
    if (!markup.includes(expected)) {
      return `${name} markup is missing \`${expected}\`, so no binding reached the DOM`
    }
  }
  return null
}

function checkBrokenCalls(): string | null {
  const turn = brokenTurn()
  const { applied, issues } = applyToolCalls(turn.calls, DEFAULT_APP_STATE)

  if (applied.every((call) => call.ok)) return 'every call built to fail was accepted'
  if (!issues.some((issue) => issue.message.includes('unknown tool'))) {
    return 'the unknown tool was not reported'
  }
  if (!issues.some((issue) => issue.stage === 'props')) {
    return `no argument was rejected; got ${issues.map((issue) => issue.stage).join(', ')}`
  }
  const unlocated = issues.find((issue) => !issue.nodePath.startsWith('toolCalls['))
  if (unlocated !== undefined) return `an issue has no call to point at: ${unlocated.message}`

  // The bad title id is only caught once the screen is rebuilt, which is the point: the
  // tool schema cannot know which ids exist, and the binding pass does.
  const { state } = applyToolCalls(turn.calls, DEFAULT_APP_STATE)
  const validated = validateUiTree(homeTree(state.home, demoDataset), demoDataset)
  if (validated.ok) return 'the invented title id survived the binding pass'
  return null
}

// Claude is handed JSON Schema and answers with arguments that zod then checks. If those
// two drift the model is told one contract and judged by another, so this walks every
// tool and asserts the derived schema still describes the zod shape it came from.
function checkToolSchemas(): string | null {
  const defined = toolDefinitions()
  if (defined.length !== TOOL_NAMES.length) return 'a tool is missing from the wire definitions'

  for (const tool of defined) {
    if (tool.description.trim() === '') return `${tool.name} has no description for the model`
    if (tool.input_schema.type !== 'object') return `${tool.name} does not take an object`

    const shape = TOOLS[tool.name as keyof typeof TOOLS].input.shape
    const fromZod = Object.keys(shape)
    const inSchema = Object.keys(tool.input_schema.properties ?? {})
    const missing = fromZod.filter((key) => !inSchema.includes(key))
    if (missing.length > 0) return `${tool.name} schema is missing ${missing.join(', ')}`

    const required = tool.input_schema.required ?? []
    for (const key of fromZod) {
      const optional = (shape[key] as { isOptional: () => boolean }).isOptional()
      if (optional === required.includes(key)) {
        return `${tool.name}.${key} is ${optional ? 'optional' : 'required'} in zod but the schema says otherwise`
      }
    }
  }

  // An enum that drifts from its source table is the quiet way a tool stops offering a
  // theme that exists.
  const modes = toJsonSchema(TOOLS.set_theme.input).properties?.mode?.enum ?? []
  if (modes.join(',') !== Object.keys(THEMES).join(',')) {
    return `set_theme offers ${modes.join(', ')} but the themes are ${Object.keys(THEMES).join(', ')}`
  }
  return null
}

// A 'use client' module handed to the server resolves to client references, not to the
// values it exports. Rendering a client component from the server is the normal pattern
// and fine; reading a table out of one is not. The tool schemas read THEMES and DENSITY at
// module scope, and when those sat in a client module the enums came back empty and every
// valid theme was rejected at runtime, while this script, which has no RSC boundary, kept
// passing. So: the modules that build and apply tool calls must all be plain modules.
function checkServerModules(): string | null {
  const seen = new Set<string>()
  const queue = ['pipeline/tools/tools.ts', 'pipeline/tools/appState.ts', 'pipeline/tools/applyToolCalls.ts']

  while (queue.length > 0) {
    const relative = queue.pop() as string
    if (seen.has(relative)) continue
    seen.add(relative)

    const full = join(process.cwd(), relative)
    let source: string
    try {
      source = readFileSync(full, 'utf8')
    } catch {
      continue
    }

    if (/^\s*['"]use client['"]/.test(source)) {
      return `${relative} is a client module, and the route handler reads it`
    }

    // `import type` is erased before the code runs, so it cannot pull a client module in.
    const runtime = source.replace(/^import type [^;]*?from '[^']+'/gms, '')

    const dir = relative.slice(0, relative.lastIndexOf('/'))
    for (const hit of runtime.matchAll(/from '(\.[^']+)'/g)) {
      const target = hit[1] as string
      for (const ext of ['.ts', '.tsx', '/index.ts']) {
        const candidate = normalise(`${dir}/${target}${ext}`)
        if (existsSync(join(process.cwd(), candidate))) {
          queue.push(candidate)
          break
        }
      }
    }
  }

  return seen.size < 4 ? `only walked ${seen.size} modules, so the scan found nothing` : null
}

function normalise(path: string): string {
  const parts: string[] = []
  for (const piece of path.split('/')) {
    if (piece === '.' || piece === '') continue
    if (piece === '..') parts.pop()
    else parts.push(piece)
  }
  return parts.join('/')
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
    return new Response(
      JSON.stringify({
        content: [
          { type: 'text', text: 'Warmed it up.' },
          { type: 'tool_use', id: 'call_1', name: 'set_theme', input: { mode: 'dusk' } },
        ],
      }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )
  }

  try {
    const answer = await callClaudeTools({
      data: demoDataset,
      messages: [{ role: 'user', content: 'make it cosy' }],
    })
    if (!answer.ok) return `the call failed: ${answer.error}`
    if (seen.length !== 1) return `expected one request, saw ${seen.length}`
    if (answer.calls.length !== 1) return `read ${answer.calls.length} tool calls from the answer`
    if (answer.say !== 'Warmed it up.') return `read the sentence as \`${answer.say}\``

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

    const sent: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : null
    if (!isRecord(sent)) return 'the body is not a JSON object'
    if (sent.model !== 'claude-sonnet-5-5') return `sent model ${String(sent.model)}`
    if (!Array.isArray(sent.messages) || sent.messages.length !== 1) return 'the body carries no single user message'

    if (!Array.isArray(sent.tools)) return 'the body carries no tools'
    const names = sent.tools.map((tool) => (isRecord(tool) ? String(tool.name) : '?'))
    const absent = TOOL_NAMES.filter((name) => !names.includes(name))
    if (absent.length > 0) return `the body never offers ${absent.join(', ')}`
    for (const tool of sent.tools) {
      if (!isRecord(tool) || !isRecord(tool.input_schema)) return `${String(isRecord(tool) ? tool.name : '?')} carries no input_schema`
    }
    if (!isRecord(sent.tool_choice) || sent.tool_choice.type !== 'auto') {
      return `tool_choice was ${JSON.stringify(sent.tool_choice)}`
    }

    const system = typeof sent.system === 'string' ? sent.system : ''
    if (!system.includes('featured.title')) return 'the system prompt carries no dataset catalog'
    if (!system.includes('Hard rules')) return 'the system prompt carries no handwritten rules'
    for (const title of demoDataset.catalog) {
      if (!system.includes(`\`${title.id}\``)) return `the title catalog never names \`${title.id}\``
    }
    return null
  } finally {
    globalThis.fetch = realFetch
    restore('ANTHROPIC_API_KEY', realKey)
    restore('ANTHROPIC_MODEL', realModel)
  }
}

// The second round is what lets the assistant speak and what lets it fix itself: every
// call it made comes back as a tool_result, a rejected one saying why.
async function checkToolResultRound(): Promise<string | null> {
  const realFetch = globalThis.fetch
  const realKey = process.env.ANTHROPIC_API_KEY
  const sent: string[] = []

  const rounds = [
    {
      content: [
        { type: 'tool_use', id: 'call_1', name: 'set_theme', input: { mode: 'neon' } },
        {
          type: 'tool_use',
          id: 'call_2',
          name: 'set_rows',
          input: { rows: [{ label: 'Keep watching', kind: 'rail', dataPath: 'rails.continueWatching' }] },
        },
      ],
    },
    {
      content: [
        { type: 'text', text: 'Switched to dusk instead.' },
        { type: 'tool_use', id: 'call_3', name: 'set_theme', input: { mode: 'dusk' } },
      ],
    },
  ]

  process.env.ANTHROPIC_API_KEY = 'verify-script-placeholder'
  globalThis.fetch = async (_url, init) => {
    sent.push(typeof init?.body === 'string' ? init.body : '')
    const round = rounds[Math.min(sent.length - 1, rounds.length - 1)]
    return new Response(JSON.stringify(round), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  try {
    const result = await generateUiTree({ request: 'make it neon', data: demoDataset })
    if (sent.length !== 2) return `expected exactly two model calls, saw ${sent.length}`
    if (!result.ok) return `the screen failed: ${result.issues.map((issue) => issue.message).join(' | ')}`
    if (result.source !== 'claude') return `source was ${result.source}`
    if (result.assistantMessage !== 'Switched to dusk instead.') {
      return `the sentence from the second round never arrived: \`${result.assistantMessage}\``
    }
    if (result.appearance.mode !== 'dusk') return `the correction never landed; mode is ${result.appearance.mode}`

    const rejected = result.calls.filter((call) => !call.ok)
    if (rejected.length !== 1) return `expected one rejected call, saw ${rejected.length}`

    const second: unknown = JSON.parse(sent[1] ?? '{}')
    if (!isRecord(second) || !Array.isArray(second.messages)) return 'the second call sent no messages'
    const roles = second.messages.map((turn) => (isRecord(turn) ? String(turn.role) : '?')).join(' ')
    if (roles !== 'user assistant user') return `the second round sent ${roles}`

    const wire = JSON.stringify(second.messages)
    if (!wire.includes('tool_result')) return 'the second round sent no tool_result blocks'
    if (!wire.includes('"tool_use_id":"call_1"')) return 'the rejected call got no result of its own'
    if (!wire.includes('"is_error":true')) return 'the rejected call was not reported as an error'
    if (!wire.includes('neon')) return 'the second round never echoes the call it made'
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
