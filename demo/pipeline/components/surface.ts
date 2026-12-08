// The registry keeps repeating two shapes: a card that holds content, and a mark that
// encodes a value. Neither was named anywhere, so eight files each spelled out the same
// flat outlined box and five each filled a bar with the same flat brand colour. That is
// what makes a set of components read as generated rather than designed. Naming the two
// shapes here is the same move resolveBinding makes for data: one door, stated once.

// A dark surface reads as raised from two cues together: a lit edge along the top, where
// it catches the light, and a shadow that spreads and softens as it falls away. A 1px
// border gives neither, which is why every panel sat flat on the page. The wash stops at
// 96px so a tall card is lit at its head rather than tinted all the way down.
const LIFT =
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_1px_2px_rgba(0,0,0,0.45),0_14px_32px_-12px_rgba(0,0,0,0.8)]'
const WASH = 'bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0)_96px)]'

export const CARD = `border border-white/[0.07] bg-surface ${WASH} ${LIFT}`

// Art carries its own weight, so a card built around it sits higher and skips the wash
// that would otherwise milk the top of the image.
export const CARD_ART =
  'border border-white/[0.07] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.5),0_22px_48px_-16px_rgba(0,0,0,0.9)]'

// A bar is read by length, so it wants a channel it visibly sits inside rather than a
// lighter rectangle behind it.
export const TRACK = 'bg-black/30 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)]'

// One flat fill of the brand colour is the other half of the generated look. A gradient
// along the bar with a glow at its end gives the eye an edge to land on.
export const MARK =
  'bg-[linear-gradient(90deg,#0b4fc4,#2f9bff)] shadow-[0_0_14px_rgba(47,155,255,0.35)]'
export const MARK_MUTED = 'bg-[linear-gradient(90deg,#2a3650,#46577a)]'

// A callout is an aside inside the reading flow, not a panel laid on top of it, so it
// takes a shallower shadow than CARD and keeps its coloured edge as the loud signal.
export const CALLOUT = 'shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_20px_-10px_rgba(0,0,0,0.7)]'

// A bar that runs behind its own label has to stay quiet enough to read through, so it
// tints the row rather than painting over it.
export const MARK_SOFT = 'bg-[linear-gradient(90deg,rgba(11,79,196,0.6),rgba(47,155,255,0.26))]'
export const MARK_SOFT_MUTED = 'bg-[linear-gradient(90deg,rgba(255,255,255,0.09),rgba(255,255,255,0.03))]'

// A tile is the one surface that leaves the page when you point at it, so its shadow
// deepens as it rises. The row clips what overflows it vertically, so the raised
// shadow stays within the padding Rail leaves below each tile.
export const TILE =
  'shadow-[0_6px_18px_rgba(0,0,0,0.55)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.8)] focus-visible:shadow-[0_14px_30px_rgba(0,0,0,0.8)]'
