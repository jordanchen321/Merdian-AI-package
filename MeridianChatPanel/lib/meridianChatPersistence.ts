import type { UIMessage } from 'ai'

const PREFIX = 'meridian:chat:v1'
const MAX_MESSAGES = 80

/** Stable localStorage key for a chat session. */
export function meridianChatStorageKey(chatId: string): string {
  const id = (chatId || 'default').trim().slice(0, 128)
  return `${PREFIX}:${id}`
}

export function loadMeridianChat(key: string): UIMessage[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed as UIMessage[]
  } catch {
    return []
  }
}

export function saveMeridianChat(key: string, messages: UIMessage[]): void {
  if (typeof window === 'undefined') return
  try {
    const list = messages.length > MAX_MESSAGES ? messages.slice(-MAX_MESSAGES) : messages
    localStorage.setItem(key, JSON.stringify(list))
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      try {
        localStorage.setItem(key, JSON.stringify(messages.slice(-40)))
      } catch {
        /* ignore */
      }
    }
  }
}
