import { NextResponse } from 'next/server'
import { z } from 'zod'

import { claudeModel, hasClaudeKey } from '@/pipeline/claude'
import { demoDataset } from '@/pipeline/data/demoDataset'
import { generateUiTree } from '@/pipeline/generateUiTree'
import type { GenerateUiRequest, GenerateUiResponse } from '@/pipeline/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const appearanceSchema = z.object({
  mode: z.enum(['midnight', 'noir', 'dusk', 'aurora']),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  density: z.enum(['compact', 'standard', 'cinematic']),
  corners: z.enum(['sharp', 'soft', 'round']),
})

const bodySchema = z.object({
  request: z.string().min(1),
  appearance: appearanceSchema.optional(),
  injectInvalidTree: z.boolean().optional(),
}) satisfies z.ZodType<GenerateUiRequest>

export function GET(): NextResponse {
  return NextResponse.json({ hasKey: hasClaudeKey(), model: claudeModel() })
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = await readJson(request)
  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    const reason = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
      .join('; ')
    return NextResponse.json({ error: `malformed request body (${reason})` }, { status: 400 })
  }

  const response: GenerateUiResponse = await generateUiTree({
    request: parsed.data.request,
    data: demoDataset,
    appearance: parsed.data.appearance,
    injectInvalidTree: parsed.data.injectInvalidTree,
  })
  return NextResponse.json(response)
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return null
  }
}
