'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useChat } from '@ai-sdk/react'
import {
  DefaultChatTransport,
  isTextUIPart,
  lastAssistantMessageIsCompleteWithToolCalls,
  type UIMessage,
} from 'ai'
import { isMeridianVoidToolName, runMeridianVoidTool } from '../ACTION/void_tools'
import { ArrowUp } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import {
  MERIDIAN_THINKING_DOT_CLASS,
  MERIDIAN_THINKING_DOTS_CLASS,
  NCE_CHAT_MESSAGE_ENTRANCE,
} from '../lib/chatMessageMotion'
import { loadMeridianChat, meridianChatStorageKey, saveMeridianChat } from '../lib/meridianChatPersistence'
import { MERIDIAN_CHAT_DEFAULT_MAX_WIDTH_PX } from '../lib/meridianDockMetrics'
import { MERIDIAN_STREAM_API_PATH } from '../lib/meridianRuntime'

const btnBase =
  'rounded-full border border-border bg-surface-hover text-[var(--text)] hover:bg-accent hover:border-accent hover:text-white disabled:opacity-60 disabled:cursor-not-allowed'

const thinkingMessage: UIMessage = {
  id: 'thinking',
  role: 'assistant',
  parts: [],
}

function formatMeridianChatError(error: Error | undefined): string {
  if (!error) return 'Something went wrong.'
  const raw = error.message?.trim()
  return raw || 'Something went wrong.'
}

/** Where Meridian keeps chat turns after a full page reload. */
export type MeridianChatHistoryPersistence = 'none' | 'local' | 'database'

export type MeridianChatPanelProps = {
  /** Persist chat history under this id (default `default`). Used for `local` / `transport` identity. */
  chatId?: string
  streamApi?: string
  sidePanel?: boolean
  title?: string
  placeholder?: string
  emptyHint?: string
  maxWidth?: number | null
  className?: string
  /** `none` = memory-only; `local` = browser localStorage; `database` = your `load*` / `save*` hooks. Default `local`. */
  chatHistoryPersistence?: MeridianChatHistoryPersistence
  /** When persistence is `'database'`, hydrate messages on mount (and when `chatId` changes). */
  loadPersistedMessages?: () => Promise<UIMessage[]>
  /** When persistence is `'database'`, called ~400ms after messages change so you can persist to your backend. */
  savePersistedMessages?: (messages: UIMessage[]) => void | Promise<void>
}

export function MeridianChatPanel({
  chatId = 'default',
  streamApi = MERIDIAN_STREAM_API_PATH,
  sidePanel = false,
  title = 'Meridian',
  placeholder = 'Ask anything…',
  emptyHint = 'Ask a question to get started.',
  maxWidth = MERIDIAN_CHAT_DEFAULT_MAX_WIDTH_PX,
  className,
  chatHistoryPersistence = 'local',
  loadPersistedMessages,
  savePersistedMessages,
}: MeridianChatPanelProps) {
  const [input, setInput] = useState('')
  const [meridianReady, setMeridianReady] = useState<boolean | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const skipNextPersistRef = useRef(true)
  const loadPersistedRef = useRef(loadPersistedMessages)
  const savePersistedRef = useRef(savePersistedMessages)
  loadPersistedRef.current = loadPersistedMessages
  savePersistedRef.current = savePersistedMessages

  const storageKey = useMemo(() => meridianChatStorageKey(chatId), [chatId])
  /** Baked into hook id so changing persistence resets client chat state (avoids stale history). */
  const useChatId = `${chatId}__persist:${chatHistoryPersistence}`

  const { messages, sendMessage, status, error, setMessages, addToolOutput } = useChat({
    id: useChatId,
    messages: chatHistoryPersistence === 'none' ? [] : undefined,
    transport: new DefaultChatTransport({ api: streamApi }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      if (toolCall.dynamic) return
      if (!isMeridianVoidToolName(toolCall.toolName)) return

      runMeridianVoidTool(toolCall.toolName)
      addToolOutput({
        tool: toolCall.toolName,
        toolCallId: toolCall.toolCallId,
        output: null,
      })
    },
  })

  useEffect(() => {
    skipNextPersistRef.current = true

    if (chatHistoryPersistence === 'none') {
      return
    }

    if (chatHistoryPersistence === 'local') {
      setMessages(loadMeridianChat(storageKey))
      return
    }

    let cancelled = false
    const load = loadPersistedRef.current
    if (!load) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          '[MeridianChatPanel] chatHistoryPersistence is "database" but loadPersistedMessages was not provided; starting with an empty thread.'
        )
      }
      setMessages([])
      return
    }
    void load()
      .then((loaded) => {
        if (!cancelled) setMessages(Array.isArray(loaded) ? loaded : [])
      })
      .catch(() => {
        if (!cancelled) setMessages([])
      })
    return () => {
      cancelled = true
    }
  }, [chatHistoryPersistence, storageKey, setMessages])

  useEffect(() => {
    if (chatHistoryPersistence === 'none') return
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false
      return
    }
    const id = window.setTimeout(() => {
      if (chatHistoryPersistence === 'local') {
        saveMeridianChat(storageKey, messages)
        return
      }
      const save = savePersistedRef.current
      if (save) {
        void Promise.resolve(save(messages)).catch(() => {
          /* ignore */
        })
      } else if (process.env.NODE_ENV === 'development') {
        console.warn(
          '[MeridianChatPanel] chatHistoryPersistence is "database" but savePersistedMessages was not provided; messages are not being saved.'
        )
      }
    }, 400)
    return () => clearTimeout(id)
  }, [chatHistoryPersistence, messages, storageKey])

  useEffect(() => {
    let cancelled = false
    fetch(streamApi, { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) {
          if (!cancelled) setMeridianReady(null)
          return
        }
        const d = (await r.json()) as { meridianReady?: boolean }
        if (!cancelled) setMeridianReady(d.meridianReady === true)
      })
      .catch(() => {
        if (!cancelled) setMeridianReady(null)
      })
    return () => {
      cancelled = true
    }
  }, [streamApi])

  const isLoading = status === 'submitted' || status === 'streaming'

  const displayMessages = useMemo(() => {
    if (
      status === 'submitted' &&
      messages.length > 0 &&
      messages[messages.length - 1]?.role === 'user'
    ) {
      return [...messages, thinkingMessage]
    }
    return messages
  }, [messages, status])

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight)
  }, [displayMessages])

  const canSend = Boolean(input.trim()) && !isLoading

  const handleSubmit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault()
      const text = input.trim()
      if (!text || isLoading) return
      void sendMessage({ text })
      setInput('')
    },
    [input, isLoading, sendMessage]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
      e.preventDefault()
      handleSubmit()
    },
    [handleSubmit]
  )

  const widthClass = maxWidth != null ? 'w-full max-w-[var(--meridian-chat-max-width)]' : 'w-full'

  return (
    <section
      className={[
        sidePanel
          ? `mx-auto flex h-full min-h-0 ${widthClass} flex-col overflow-hidden rounded-2xl border border-border bg-surface text-[var(--text)]`
          : `mx-auto flex h-[500px] ${widthClass} shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface text-[var(--text)]`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        maxWidth != null
          ? ({ ['--meridian-chat-max-width' as string]: `${maxWidth}px` } as React.CSSProperties)
          : undefined
      }
      aria-label="Meridian chat"
    >
      <div className="flex h-full min-h-0 w-full flex-col">
        <div className="flex-shrink-0 border-b border-border px-4 py-3">
          <h2 className="m-0 text-base font-semibold">{title}</h2>
        </div>

        {meridianReady === false && (
          <div className="mx-4 mt-3 flex-shrink-0 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left text-xs text-[var(--text)]">
            <p className="m-0 font-semibold">OpenAI API key needed</p>
            <p className="mt-1 m-0 text-[var(--text-muted)]">
              Add <code className="rounded bg-surface-hover px-1">OPENAI_API_KEY</code> to{' '}
              <code className="rounded bg-surface-hover px-1">.env.local</code> in your Next app root, then
              restart the dev server.
            </p>
          </div>
        )}

        <div
          ref={listRef}
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
        >
          {displayMessages.length === 0 && !isLoading && (
            <p className="m-0 text-sm text-[var(--text-muted)]">{emptyHint}</p>
          )}

          {displayMessages.map((message: UIMessage) => (
            <div
              key={message.id}
              className={`grid min-w-0 items-start gap-3 ${message.role === 'user' ? 'grid-cols-[1fr] justify-end' : 'grid-cols-[1fr]'}`}
            >
              <div
                className={`max-w-[90%] break-words rounded-lg px-3 py-2 text-sm ${NCE_CHAT_MESSAGE_ENTRANCE} ${
                  message.role === 'user'
                    ? 'ml-auto border border-accent/40 bg-accent/20'
                    : 'border border-border bg-surface-hover'
                } ${message.id === 'thinking' && (!message.parts || message.parts.length === 0) ? 'text-[var(--text-muted)]' : ''}`}
              >
                {message.role === 'user' ? (
                  <div className="break-words text-sm">
                    {message.parts?.length
                      ? message.parts.map((part, idx) => {
                          if (!isTextUIPart(part)) return null
                          const text = (part.text || '').trim()
                          if (!text) return null
                          return <span key={`u-${idx}`}>{text}</span>
                        })
                      : (
                        <span>{(message as { content?: string }).content ?? ''}</span>
                      )}
                  </div>
                ) : (
                  <div className="min-w-0 space-y-2 break-words">
                    {status === 'submitted' &&
                    message.id === 'thinking' &&
                    (!message.parts || message.parts.length === 0) ? (
                      <span
                        className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]"
                        role="status"
                        aria-live="polite"
                        aria-label="Assistant is thinking"
                      >
                        <span className={MERIDIAN_THINKING_DOTS_CLASS} aria-hidden>
                          <span className={MERIDIAN_THINKING_DOT_CLASS} />
                          <span className={MERIDIAN_THINKING_DOT_CLASS} />
                          <span className={MERIDIAN_THINKING_DOT_CLASS} />
                        </span>
                        <span>Thinking…</span>
                      </span>
                    ) : message.parts?.length ? (
                      message.parts.map((part, partIndex) => {
                        if (!isTextUIPart(part)) return null
                        const text = (part.text || '').trim()
                        if (!text) return null
                        return (
                          <div
                            key={`text-${partIndex}`}
                            className="prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-0 prose-headings:text-[var(--text)] prose-p:text-[var(--text)] [&>p:first-child]:mt-0"
                          >
                            <ReactMarkdown>{text}</ReactMarkdown>
                          </div>
                        )
                      })
                    ) : (
                      <div className="prose prose-sm max-w-none break-words">
                        <ReactMarkdown>{(message as { content?: string }).content ?? ''}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div
            className={`flex-shrink-0 border-t border-border bg-red-500/10 px-4 py-2 ${NCE_CHAT_MESSAGE_ENTRANCE}`}
          >
            <p className="m-0 text-sm text-red-600 dark:text-red-400">{formatMeridianChatError(error)}</p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex flex-shrink-0 flex-col gap-2 border-t border-border p-4"
        >
          <div className="flex w-full min-w-0 items-center gap-2 rounded-full border border-border bg-surface-hover px-4 py-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={meridianReady === false ? 'Add OPENAI_API_KEY in .env.local' : placeholder}
              disabled={isLoading}
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
              aria-label="Chat message"
            />
            <button
              type="submit"
              disabled={!canSend}
              className={`${btnBase} p-2`}
              aria-label="Send message"
              title="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
