import { RiderProfile, RiderType } from '../engine/riderProfile'

/** Drawn once as SVG text, used both in the page and in the downloaded card. */
const FABRICS: Record<RiderType, { base: string; pattern: string }> = {
  // Green, like the points jersey
  sprinter: {
    base: '#12a150',
    pattern:
      '<path d="M-10 10 10 -10M-10 50 50 -10M30 50 50 30" stroke="#0b7a3b" stroke-width="7"/>',
  },
  // Polka dots, like the mountains jersey
  climber: {
    base: '#f7f5f0',
    pattern:
      '<circle cx="10" cy="10" r="7" fill="#e0262d"/><circle cx="30" cy="30" r="7" fill="#e0262d"/>',
  },
  // Short sharp slopes
  puncheur: {
    base: '#ff6a2b',
    pattern:
      '<path d="M0 30 20 10 40 30" fill="none" stroke="#a82f06" stroke-width="7"/>',
  },
  // Long flat lines
  rouleur: {
    base: '#2563d8',
    pattern: '<path d="M0 10H40M0 30H40" stroke="#8fc1ff" stroke-width="5"/>',
  },
  // Yellow, like the leader's jersey
  'all-rounder': {
    base: '#ffd21f',
    pattern: '<path d="M20 0V40" stroke="#e5a800" stroke-width="5"/>',
  },
}

const fabric = (id: string, type: RiderType) =>
  `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${FABRICS[type].base}"/>${FABRICS[type].pattern}</pattern>`

/** Body in the main type, sleeves in the secondary one */
export const jerseySvg = ({
  type,
  secondaryType,
}: Pick<RiderProfile, 'type' | 'secondaryType'>): string => {
  const body = `body-${type}`
  const sleevesType = secondaryType ?? type
  const sleeves = `sleeves-${sleevesType}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width="400" height="420">
<defs>${fabric(body, type)}${fabric(sleeves, sleevesType)}</defs>
<g stroke="#3d4653" stroke-width="5" stroke-linejoin="round">
<path d="M128 44 62 78 14 196 82 226 122 150Z" fill="url(#${sleeves})"/>
<path d="M272 44 338 78 386 196 318 226 278 150Z" fill="url(#${sleeves})"/>
<path d="M150 32C166 52 234 52 250 32L278 46C296 110 290 170 292 230L300 396C240 410 160 410 100 396L108 230C110 170 104 110 122 46Z" fill="url(#${body})"/>
<path d="M150 32C152 16 248 16 250 32 234 54 166 54 150 32Z" fill="#3d4653"/>
<path d="M200 49V404" fill="none" stroke-width="4"/>
<path d="M14 196 82 226 77 238 9 208ZM386 196 318 226 323 238 391 208Z" fill="#3d4653"/>
<path d="M101 380C160 394 240 394 299 380L300 396C240 410 160 410 100 396Z" fill="#3d4653"/>
</g></svg>`
}

export const jerseyUrl = (
  profile: Pick<RiderProfile, 'type' | 'secondaryType'>
) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(jerseySvg(profile))}`

/** Widely known for that style: no numbers are compared. */
export const FAMILY: Record<RiderType, string> = {
  sprinter: 'Mark Cavendish',
  puncheur: 'Julian Alaphilippe',
  climber: 'Marco Pantani',
  rouleur: 'Filippo Ganna',
  'all-rounder': 'Wout van Aert',
}
