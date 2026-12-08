import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { callClaudeTools, claudeModel } from '../pipeline/claude'
import { demoDataset } from '../pipeline/data/demoDataset'
import { applyToolCalls } from '../pipeline/tools/applyToolCalls'
import { DEFAULT_APP_STATE, homeTree } from '../pipeline/tools/appState'
import { toolDefinitions } from '../pipeline/tools/tools'
import { validateUiTree } from '../pipeline/validate'

// One real request, end to end: Claude is given the tools, calls some, each call is checked
// against the schema it was given, the home screen is rebuilt from the result, and that
// tree goes through the same validator as everything else.
//
//   npx tsx scripts/prove-tools.ts "make it cosy and show me something short and funny"

const FALLBACK = 'I have 40 minutes before bed and I want something funny, not sport'

function loadEnv(): void {
  try {
    const text = readFileSync(join(process.cwd(), '.env.local'), 'utf8')
    for (const line of text.split('\n')) {
      const match = /^\s*([A-Z_]+)\s*=\s*(.*)\s*$/.exec(line)
      if (match === null) continue
      const [, key, value] = match
      if (key !== undefined && process.env[key] === undefined) {
        process.env[key] = (value ?? '').replace(/^["']|["']$/g, '')
      }
    }
  } catch {
    // no .env.local; the key may already be in the environment
  }
}

async function main(): Promise<void> {
  loadEnv()
  const request = process.argv[2] ?? FALLBACK

  console.log(`tools offered: ${toolDefinitions().map((tool) => tool.name).join(', ')}`)
  console.log(`model:         ${claudeModel()}`)
  console.log(`request:       ${request}\n`)

  const answer = await callClaudeTools({
    data: demoDataset,
    messages: [{ role: 'user', content: request }],
  })

  if (!answer.ok) {
    console.log(`FAIL  the model call did not come back: ${answer.error}`)
    process.exitCode = 1
    return
  }

  console.log(`it said: ${answer.say === '' ? '(nothing)' : answer.say}\n`)
  console.log(`${answer.calls.length} tool call(s):`)
  for (const call of answer.calls) {
    console.log(`  ${call.name}(${JSON.stringify(call.args)})`)
  }

  const { state, applied, issues } = applyToolCalls(answer.calls, DEFAULT_APP_STATE)
  console.log('\napplied:')
  for (const call of applied) console.log(`  ${call.ok ? 'OK  ' : 'FAIL'} ${call.name} — ${call.detail}`)
  for (const issue of issues) console.log(`  issue ${issue.nodePath}: ${issue.message}`)

  console.log('\nappearance now:')
  console.log(`  ${JSON.stringify(state.appearance)}`)

  const tree = homeTree(state.home, demoDataset)
  const result = validateUiTree(tree, demoDataset)
  if (!result.ok) {
    console.log('\nFAIL  the rebuilt home screen does not validate:')
    for (const issue of result.issues) console.log(`  [${issue.stage}] ${issue.nodePath}: ${issue.message}`)
    process.exitCode = 1
    return
  }

  console.log('\nhome screen now:')
  for (const node of result.tree.root.children) {
    const binding = node.pick !== null ? `pick ${node.pick.length}` : `dataPath ${String(node.dataPath)}`
    const label = (node.props as { label?: string }).label ?? '—'
    console.log(`  ${node.component.padEnd(11)} ${label.padEnd(26)} ${binding}`)
  }

  const failed = applied.filter((call) => !call.ok).length
  console.log(`\n${applied.length} calls, ${failed} rejected, the rebuilt screen validates.`)
  process.exitCode = failed === 0 ? 0 : 1
}

void main()
