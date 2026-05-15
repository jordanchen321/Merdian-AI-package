# meridian-ai

Drop-in chat UI + streaming route handlers for **Next.js App Router** (React 18+), built on the [AI SDK](https://sdk.vercel.ai/docs).

This package ships **TypeScript source**. Your Next.js app must compile it from `node_modules` (see below).

## Install

```bash
npm install meridian-ai
```

Peer dependencies (your app should already have them):

- `next` ≥ 14
- `react` / `react-dom` 18 or 19

`npm` 7+ will install missing peers when you add this package.

## Required Next.js config

**1. Transpile the package** so `.ts` files inside `node_modules/meridian-ai` compile:

```js
// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['meridian-ai'],
}

export default nextConfig
```

**2. Styles** in your root layout:

```tsx
// app/layout.tsx
import 'meridian-ai/styles.css'
```

**3. Chat API route** (path must match `streamApi` on the component, default `/meridian-stream`):

```ts
// app/meridian-stream/route.ts
export { GET, POST } from 'meridian-ai/server'
```

**4. Environment**

```bash
# .env.local
OPENAI_API_KEY=sk-...
```

Restart `npm run dev` after changing env or files under `node_modules/meridian-ai` (when linking locally).

## Usage

```tsx
'use client'

import { MeridianChatPanel, MERIDIAN_STREAM_API_PATH } from 'meridian-ai'

export default function Page() {
  return (
    <MeridianChatPanel
      sidePanel
      chatId="default"
      streamApi={MERIDIAN_STREAM_API_PATH}
      title="Meridian"
    />
  )
}
```

Default stream URL is `/meridian-stream`. If you mount the route elsewhere, pass the matching path to `streamApi`.

## Tailwind (optional)

```js
// tailwind.config.ts
import type { Config } from 'tailwindcss'
import meridianPreset from 'meridian-ai/tailwind'

export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/meridian-ai/MeridianChatPanel/**/*.{js,ts,jsx,tsx}',
  ],
  presets: [meridianPreset],
} satisfies Config
```

Map the `theme.extend.colors` in the [example](MeridianChatPanel/ACTION/MeridianChatPanel.example.tsx) if you need the same tokens as the demo.

## Customize the assistant

Edit the copy under `node_modules/meridian-ai/MeridianChatPanel/ACTION/` in your workflow, or maintain a **fork / patch** — see `MeridianChatPanel/ACTION/CHECKLIST.txt` inside the package.

## Troubleshooting

| Issue | Fix |
|--------|-----|
| “Cannot find module ‘meridian-ai’” / TS can’t resolve | Ensure `transpilePackages: ['meridian-ai']` and restart dev server. |
| Styles missing | `import 'meridian-ai/styles.css'` in `app/layout.tsx`. |
| `OPENAI_API_KEY` errors | Set key in `.env.local` at the **Next app root**. |
| Duplicate React errors | Peers should align with your app; avoid pinning a second React via other deps. |

## License

Add a license file to your fork or project as needed; this template package does not ship a default `LICENSE`.
