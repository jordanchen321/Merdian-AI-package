'use client'

import { MeridianChatPanel, type MeridianChatPanelProps } from './components/MeridianChatPanel'

export type { MeridianChatPanelProps as MeridianAiProps }

/** Drop-in Meridian chat — general-purpose assistant (no CSV workspace required). */
export function MeridianAi(props: MeridianChatPanelProps) {
  return <MeridianChatPanel sidePanel {...props} />
}
