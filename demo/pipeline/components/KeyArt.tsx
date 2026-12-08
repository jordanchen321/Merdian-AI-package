import Image from 'next/image'

import { artwork } from '../data/artwork'

// Every card's art comes through here, so the rules about where art lives and how large it
// is downloaded are stated once.
//
// Art is served from the provider's CDN at full size, and Next's optimizer resizes it per
// slot, so a 248px tile stops pulling a 1920px file. `sizes` is what tells the optimizer
// which width to cut, so each caller states the slot it fills.
//
// Next replaces process.env.__NEXT_IMAGE_OPTS with the app's real image config while it
// bundles. Outside a Next bundle, such as the node-side checks in scripts/, it is absent,
// next/image has no host allowlist to check against, and a remote URL throws. There the
// plain element renders the same markup without the optimizer, which is all those checks
// need.
const INSIDE_NEXT = process.env.__NEXT_IMAGE_OPTS !== undefined

export type KeyArtProps = {
  id: string
  sizes: string
  className: string
  tint?: string
  priority?: boolean
}

const WIDTH = 1600
const HEIGHT = 900

export function KeyArt({ id, sizes, className, tint, priority = false }: KeyArtProps) {
  const src = artwork[id]?.backdrop ?? `/art/${id}.jpg`
  const style = tint === undefined ? undefined : { backgroundColor: tint }

  if (!INSIDE_NEXT) {
    return (
      <img src={src} alt="" width={WIDTH} height={HEIGHT} style={style} className={className} />
    )
  }

  return (
    <Image
      src={src}
      alt=""
      width={WIDTH}
      height={HEIGHT}
      sizes={sizes}
      priority={priority}
      style={style}
      className={className}
    />
  )
}
