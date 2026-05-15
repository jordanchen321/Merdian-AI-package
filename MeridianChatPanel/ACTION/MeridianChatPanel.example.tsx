/**
 * =============================================================================
 * MeridianChatPanel — full Next.js setup (copy files into your app)
 * =============================================================================
 *
 * Minimum file tree (App Router):
 *
 *   your-next-app/                    (this repo: the dist/ folder)
 *   ├── MeridianChatPanel/            ← meridian-ai package (edit ACTION/ here)
 *   ├── .env.local                    ← OPENAI_API_KEY (see MeridianChatPanel/ACTION/env.local.example)
 *   ├── next.config.mjs
 *   ├── tailwind.config.ts
 *   ├── tailwind.preset.cjs
 *   ├── postcss.config.mjs
 *   └── app/
 *       ├── layout.tsx                ← import meridian-ai/styles.css
 *       ├── globals.css               ← theme CSS variables
 *       ├── page.tsx                  ← MeridianChatPanel (bottom of this file)
 *       └── meridian-stream/
 *           └── route.ts              ← export GET/POST from meridian-ai/server
 *
 * Runtime: `npm run dev` starts ONE Next.js server (pages + API routes). No separate backend.
 * Stop with Ctrl+C in that terminal — closing only the browser tab does not stop the server.
 *
 * Meridian package (colocated in MeridianChatPanel/):
 *   MeridianChatPanel/ACTION/system-prompt.txt — assistant personality
 *   MeridianChatPanel/ACTION/void_tools.ts     — client / void tools (UI effects)
 *   MeridianChatPanel/ACTION/return_tools.ts   — server tools (return data)
 *
 * From project root: npm install && npm run dev
 * Imports use meridian-ai (resolved via tsconfig paths to ./MeridianChatPanel).
 *
 * -----------------------------------------------------------------------------
 * 1) next.config.mjs
 * -----------------------------------------------------------------------------
 *
 * /** @type {import('next').NextConfig} * /
 * const nextConfig = {
 *   transpilePackages: ['meridian-ai'],
 * }
 * export default nextConfig
 *
 * -----------------------------------------------------------------------------
 * 2) postcss.config.mjs
 * -----------------------------------------------------------------------------
 *
 * /** @type {import('postcss-load-config').Config} * /
 * const config = {
 *   plugins: { tailwindcss: {}, autoprefixer: {} },
 * }
 * export default config
 *
 * -----------------------------------------------------------------------------
 * 3) tailwind.config.ts
 * -----------------------------------------------------------------------------
 *
 * import type { Config } from 'tailwindcss'
 * import meridianPreset from 'meridian-ai/tailwind'
 *
 * const config: Config = {
 *   content: [
 *     './app',
 *     './MeridianChatPanel',
 *     './node_modules/meridian-ai/MeridianChatPanel',
 *   ],
 *   presets: [meridianPreset],
 *   theme: {
 *     extend: {
 *       colors: {
 *         bg: 'var(--bg)',
 *         surface: 'var(--surface)',
 *         'surface-hover': 'var(--surface-hover)',
 *         border: 'var(--border)',
 *         accent: 'var(--accent)',
 *         'accent-hover': 'var(--accent-hover)',
 *         success: 'var(--success)',
 *         warn: 'var(--warn)',
 *         error: 'var(--error)',
 *         foreground: 'var(--text)',
 *         muted: { DEFAULT: 'var(--surface-hover)', foreground: 'var(--text-muted)' },
 *       },
 *     },
 *   },
 * }
 * export default config
 *
 * -----------------------------------------------------------------------------
 * 4) .env.local (app root — do not commit)
 * -----------------------------------------------------------------------------
 *
 * OPENAI_API_KEY=sk-...
 *
 * -----------------------------------------------------------------------------
 * 5) app/meridian-stream/route.ts
 * -----------------------------------------------------------------------------
 *
 * export { GET, POST } from 'meridian-ai/server'
 *
 * GET  → { meridianReady: boolean }  (client probes this on load)
 * POST → streams chat; uses MeridianChatPanel/ACTION/system-prompt.txt
 *
 * -----------------------------------------------------------------------------
 * 6) app/layout.tsx
 * -----------------------------------------------------------------------------
 *
 * import type { Metadata } from 'next'
 * import './globals.css'
 * import 'meridian-ai/styles.css'
 *
 * export const metadata: Metadata = {
 *   title: 'Meridian',
 *   description: 'Meridian AI chat',
 * }
 *
 * export default function RootLayout({ children }: { children: React.ReactNode }) {
 *   return (
 *     <html lang="en" className="light">
 *       <body className="min-h-screen bg-bg text-[var(--text)]">{children}</body>
 *     </html>
 *   )
 * }
 *
 * -----------------------------------------------------------------------------
 * 7) app/globals.css
 * -----------------------------------------------------------------------------
 *
 * @tailwind base;
 * @tailwind components;
 * @tailwind utilities;
 *
 * :root,
 * .light {
 *   --text: #1a1f26;
 *   --text-muted: #4a5568;
 *   --bg: #ffffff;
 *   --surface: #ffffff;
 *   --surface-hover: #eef1f5;
 *   --border: #b8c5d6;
 *   --accent: #4a7ab5;
 *   --accent-hover: #3a6a9a;
 *   --success: #22c55e;
 *   --warn: #f59e0b;
 *   --error: #ef4444;
 *   --selection-bg: #779ecb;
 *   --selection-fg: #ffffff;
 * }
 *
 * body {
 *   @apply antialiased font-sans;
 *   background-color: var(--bg);
 *   color: var(--text);
 * }
 *
 * @media (prefers-reduced-motion: reduce) {
 *   .animate-nce-chat-message {
 *     animation: none !important;
 *     opacity: 1 !important;
 *     transform: none !important;
 *   }
 * }
 *
 * -----------------------------------------------------------------------------
 * 8) app/page.tsx — copy the component below
 * -----------------------------------------------------------------------------
 *
 * Props (all optional):
 *   chatId                  — stable id for transport + persistence key suffix (default "default")
 *   chatHistoryPersistence  — "none" (memory-only), "local" (browser localStorage; default),
 *                             or "database" (pass loadPersistedMessages + savePersistedMessages)
 *   loadPersistedMessages   — async load UIMessages (required for database persistence)
 *   savePersistedMessages   — called debounced ~400ms after messages change (for database)
 *   streamApi               — API path (default "/meridian-stream")
 *   sidePanel               — true = full-height panel styling (recommended)
 *   title                   — header text
 *   placeholder             — input placeholder
 *   emptyHint               — shown when no messages
 *   maxWidth                — panel max width in px (default 420); null = full width
 *
 * Run: npm run dev → open http://localhost:3000
 * Restart dev server after changing .env.local or system-prompt.txt.
 *
 * Working reference: Meridian AI/dist/ (demo app with all of the above).
 * =============================================================================
 */

'use client'

import { MeridianChatPanel } from 'meridian-ai'

/** Drop into app/page.tsx */
export default function MeridianChatPanelExamplePage() {
  return (
    <main className="box-border flex h-svh w-full flex-col bg-bg p-4">
      <div className="flex min-h-0 flex-1 flex-col">
        <MeridianChatPanel
          sidePanel
          chatHistoryPersistence="none"
          chatId="default"
          streamApi="/meridian-stream"
          title="Meridian"
          placeholder="Ask anything…"
          emptyHint="Ask a question to get started."
        />
      </div>
    </main>
  )
}
