import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

export const metadata: Metadata = {
  title: 'Meridian generative UI demo',
  description: 'A chat request becomes a validated JSON tree, then React components.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="h-full bg-bg font-sans text-foreground">{children}</body>
    </html>
  )
}
