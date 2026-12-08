import { renderToStaticMarkup } from 'react-dom/server'
import * as React from 'react'

Object.assign(globalThis, { React })

import { demoDataset } from '../pipeline/data/demoDataset'
import { generateUiTree } from '../pipeline/generateUiTree'
import { renderUiTree } from '../pipeline/render'

const REQUEST = 'I have 40 minutes before bed and I want something funny, not sport'

/** A tree shaped the way Claude answers, used to drive the real pipeline without spending credit. */
const MODEL_ANSWER = {
  title: 'Something light before bed',
  summary: 'Comedy that fits in 40 minutes, with the sport rows left out.',
  root: {
    component: 'stack',
    props: { direction: 'vertical', gap: 'lg' },
    children: [
      {
        component: 'hero',
        dataPath: 'catalog[7]',
        props: { eyebrow: 'Short and funny', ctaLabel: 'Play episode' },
      },
      {
        component: 'text',
        props: { text: 'Episodes here run well under 40 minutes, so you can finish one tonight.' },
      },
      {
        component: 'rail',
        dataPath: 'rails.continueWatching',
        props: { label: 'Pick up where you left off', showProgress: true },
      },
    ],
  },
}

async function main() {
  const realFetch = globalThis.fetch
  let sawEndpoint = ''
  let sawSystemPrompt = ''

  globalThis.fetch = async (url: Parameters<typeof realFetch>[0], init?: RequestInit) => {
    sawEndpoint = String(url)
    const body: unknown = JSON.parse(String(init?.body ?? '{}'))
    sawSystemPrompt = String((body as { system?: unknown }).system ?? '')
    return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(MODEL_ANSWER) }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }
  process.env.ANTHROPIC_API_KEY = 'test-key-not-a-real-credential'

  try {
    const result = await generateUiTree({ request: REQUEST, data: demoDataset })

    const checks: [string, boolean, string][] = [
      ['the request went to the Anthropic Messages API', sawEndpoint === 'https://api.anthropic.com/v1/messages', sawEndpoint],
      ['the skills file went with it', sawSystemPrompt.includes('rail') && sawSystemPrompt.includes('rails.continueWatching'), `${sawSystemPrompt.length} characters of system prompt`],
      ['the answer is attributed to Claude, not the offline planner', result.source === 'claude', result.source],
      ['the tree passed validation', result.ok && result.tree !== null, `${result.issues.length} issues`],
    ]

    if (result.tree) {
      const markup = renderToStaticMarkup(renderUiTree(result.tree, demoDataset) as React.ReactElement)
      checks.push([
        'data reached the DOM through the node dataPaths',
        markup.includes('Only Murders in the Building') && markup.includes('Shogun'),
        'hero title and a continue-watching tile',
      ])
    }

    for (const [name, pass, detail] of checks) {
      console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  (${detail})`)
    }
    console.log('')
    for (const stage of result.stages) {
      console.log(`  ${stage.id.padEnd(9)} ${stage.status.padEnd(8)} ${stage.detail}`)
    }
    process.exitCode = checks.every(([, pass]) => pass) ? 0 : 1
  } finally {
    globalThis.fetch = realFetch
  }
}

void main()
