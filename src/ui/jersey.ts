import { RiderMix, RiderType } from '../engine/riderProfile'

const CREAM = '#f3e8d0'
const BURGUNDY = '#a02a43'
const GREEN = '#1f7a4d'
const ORANGE = '#d9622b'
const PETROL = '#21697a'
const MUSTARD = '#e3a93c'
const INK = '#1c1a1a'

/**
 * Original designs in the spirit of 1960s wool jerseys. They deliberately
 * avoid the distinctive jerseys of real races, some of which are trademarks.
 */
interface Design {
  base: string
  /** Collar, cuffs and hem */
  trim: string
  /** Body motif: x from 100 to 300, y from 32 to 396 */
  chest: string
  /** Sleeve motif, drawn from x = -60 to 60, y = 0 at the cuff and negative upwards */
  sleeve: string
}

const band = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string
) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`

const checkers = (
  x: number,
  y: number,
  columns: number,
  rows: number,
  size: number
) => {
  let squares = ''
  for (let row = 0; row < rows; row++)
    for (let column = row % 2; column < columns; column += 2)
      squares += `M${x + column * size} ${y + row * size}h${size}v${size}h-${size}z`
  return `<path d="${squares}" fill="${CREAM}"/>`
}

const slope = (points: string, color: string, width: number) =>
  `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="miter"/>`

const DESIGNS: Record<RiderType, Design> = {
  // A finish-line checkerboard
  sprinter: {
    base: GREEN,
    trim: CREAM,
    chest: checkers(90, 150, 11, 4, 20),
    sleeve: checkers(-64, -78, 8, 3, 16),
  },
  // A mountain skyline
  climber: {
    base: BURGUNDY,
    trim: CREAM,
    chest:
      '<path d="M90 205 128 162 150 186 192 138 232 188 256 164 310 212V240H90Z" fill="#d98a92"/>' +
      `<path d="M90 226 120 196 146 216 178 180 206 210 236 184 262 214 284 198 310 222V246H90Z" fill="${CREAM}"/>`,
    sleeve: `<path d="M-64 -56 -34 -88 -14 -66 10 -96 34 -64 64 -84V-34H-64Z" fill="${CREAM}"/>`,
  },
  // Short, steep hills
  puncheur: {
    base: ORANGE,
    trim: CREAM,
    chest:
      slope('90,268 200,158 310,268', CREAM, 24) +
      slope('90,304 200,194 310,304', '#7a2f14', 14),
    sleeve:
      slope('-64,-22 0,-86 64,-22', CREAM, 16) +
      slope('-64,2 0,-62 64,2', '#7a2f14', 8),
  },
  // Long flat roads
  rouleur: {
    base: PETROL,
    trim: MUSTARD,
    chest:
      band(90, 150, 220, 34, CREAM) +
      band(90, 194, 220, 12, MUSTARD) +
      band(90, 216, 220, 34, CREAM),
    sleeve:
      band(-64, -88, 128, 20, CREAM) +
      band(-64, -62, 128, 8, MUSTARD) +
      band(-64, -48, 128, 20, CREAM),
  },
  // A quarter in the colour of each other type
  'all-rounder': {
    base: CREAM,
    trim: CREAM,
    chest:
      band(80, 20, 115, 188, GREEN) +
      band(205, 20, 115, 188, ORANGE) +
      band(80, 218, 115, 200, PETROL) +
      band(205, 218, 115, 200, BURGUNDY),
    sleeve:
      band(-70, -200, 140, 126, BURGUNDY) + band(-70, -64, 140, 80, PETROL),
  },
}

const BODY =
  'M150 32C166 52 234 52 250 32L278 46C296 110 290 170 292 230L300 396C240 410 160 410 100 396L108 230C110 170 104 110 122 46Z'
const SLEEVE = 'M128 44 62 78 14 196 82 226 122 150Z'

/** Body in the main type, sleeves in the secondary one. */
export const jerseySvg = ({
  type,
  secondaryType,
}: Pick<RiderMix, 'type' | 'secondaryType'>): string => {
  const body = DESIGNS[type]
  const arms = DESIGNS[secondaryType ?? type]
  const outline = `fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`
  const sleeve = `<g clip-path="url(#sleeve)"><path d="${SLEEVE}" fill="${arms.base}"/><g transform="translate(48 211) rotate(23.8)">${arms.sleeve}</g></g>
<path d="${SLEEVE}" ${outline}/>
<path d="M14 196 82 226 75 243 7 213Z" fill="${arms.trim}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width="400" height="420">
<clipPath id="body"><path d="${BODY}"/></clipPath><clipPath id="sleeve"><path d="${SLEEVE}"/></clipPath>
${sleeve}
<g transform="translate(400 0) scale(-1 1)">${sleeve}</g>
<g clip-path="url(#body)"><path d="${BODY}" fill="${body.base}"/>${body.chest}
<path d="M90 372C160 390 240 390 310 372V420H90Z" fill="${body.trim}"/>
<path d="M90 372C160 390 240 390 310 372" ${outline}/></g>
<path d="${BODY}" ${outline}/>
<path d="M192 46H208V122H192Z" fill="${body.trim}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<g fill="${INK}"><circle cx="200" cy="72" r="3.5"/><circle cx="200" cy="91" r="3.5"/><circle cx="200" cy="110" r="3.5"/></g>
<path d="M150 32C152 14 248 14 250 32L240 56 200 46 160 56Z" fill="${body.trim}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M160 29C172 40 228 40 240 29 226 20 174 20 160 29Z" fill="${INK}"/>
</svg>`
}

export const jerseyUrl = (profile: Pick<RiderMix, 'type' | 'secondaryType'>) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(jerseySvg(profile))}`

/** Widely known for that style: no numbers are compared. */
export const FAMILY: Record<RiderType, string> = {
  sprinter: 'Mark Cavendish',
  puncheur: 'Julian Alaphilippe',
  climber: 'Marco Pantani',
  rouleur: 'Filippo Ganna',
  'all-rounder': 'Wout van Aert',
}
