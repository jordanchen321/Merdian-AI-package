/** Desktop chat column height (optional layout helper). */
export const MERIDIAN_DOCK_PANEL_HEIGHT_CSS =
  'calc(100svh - var(--nce-meridian-top, 6.75rem) - 1.25rem - env(safe-area-inset-bottom, 0px))'

/** Default max width for standalone `MeridianChatPanel` / `MeridianAi` (px). */
export const MERIDIAN_CHAT_DEFAULT_MAX_WIDTH_PX = 420

// Mobile: both docks use Tailwind `h-[560px]` (literal string for JIT).
