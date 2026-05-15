import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

function parseOpenAiKeyFromEnvFile(content: string): string | null {
  const match = content.match(/^\s*OPENAI_API_KEY\s*=\s*(.*)$/m)
  if (!match) return null
  const v = match[1].trim().replace(/^["']|["']$/g, '')
  return v.length > 0 ? v : null
}

/**
 * Ensure OPENAI_API_KEY is on process.env.
 * Next loads `dist/.env.local` when the demo app runs from `dist/` (see package.json `dev` script).
 */
export function ensureOpenAIKey(): void {
  if (process.env.OPENAI_API_KEY?.trim()) return

  const candidates = [join(process.cwd(), '.env.local')]

  for (const envPath of candidates) {
    if (!existsSync(envPath)) continue
    try {
      const content = readFileSync(envPath, 'utf-8')
      const key = parseOpenAiKeyFromEnvFile(content)
      if (key) {
        process.env.OPENAI_API_KEY = key
        return
      }
    } catch {
      /* ignore */
    }
  }
}

export function hasOpenAiKey(): boolean {
  ensureOpenAIKey()
  return Boolean(process.env.OPENAI_API_KEY?.trim())
}
