import { RiderMix, RiderType, Trait, TRAITS } from '../engine/riderProfile'

/** A friend's result, carried by the link itself: no server involved. */
export interface Challenge {
  name: string
  mix: RiderMix
  /** Measured with watts, or guessed by the quiz */
  measured: boolean
}

export const MAX_NAME_LENGTH = 20

const CODES: Record<RiderType, string> = {
  sprinter: 's',
  puncheur: 'p',
  climber: 'c',
  rouleur: 'r',
  'all-rounder': 'a',
}
const typeOf = (code: string | undefined) =>
  (Object.keys(CODES) as RiderType[]).find((type) => CODES[type] === code)

const cleanName = (name: string) =>
  name
    .replace(/[^\p{L}\p{M}\p{N} '’.-]/gu, '')
    .trim()
    .slice(0, MAX_NAME_LENGTH)

/**
 * The result goes after the `#`, which browsers never send to the server.
 * Weight and watts are left out on purpose.
 */
export const challengeUrl = (
  { name, mix, measured }: Challenge,
  page: string
): string => {
  const types =
    CODES[mix.type] + (mix.secondaryType ? CODES[mix.secondaryType] : '')
  const shares = TRAITS.map((trait) => Math.round(mix.shares[trait] * 100))
  const code = [types, measured ? 'w' : 'q', shares.join('.')].join('-')
  const from = cleanName(name)
  return `${page.split('#')[0]}#defi=${code}${from && `-${encodeURIComponent(from)}`}`
}

/** Links can be edited by anyone: anything unexpected gives undefined. */
export const parseChallenge = (hash: string): Challenge | undefined => {
  const match =
    /^#defi=([spcra])([spcr])?-([qw])-(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:-(.*))?$/.exec(
      hash
    )
  if (!match) return undefined
  const [, main, secondary, source, ...rest] = match
  const percents = rest.slice(0, 4).map(Number)
  const total = percents.reduce((a, b) => a + b, 0)
  if (total < 97 || total > 103 || main === secondary) return undefined

  let name = ''
  try {
    name = cleanName(decodeURIComponent(rest[4] ?? ''))
  } catch {
    /* broken encoding: anonymous challenge */
  }
  return {
    name,
    measured: source === 'w',
    mix: {
      type: typeOf(main)!,
      secondaryType: typeOf(secondary) as Trait | undefined,
      shares: Object.fromEntries(
        TRAITS.map((trait, i) => [trait, percents[i] / total])
      ) as Record<Trait, number>,
    },
  }
}

/** 0 = nothing in common, 1 = same mix */
export const similarity = (a: RiderMix, b: RiderMix): number =>
  TRAITS.reduce(
    (sum, trait) => sum + Math.min(a.shares[trait], b.shares[trait]),
    0
  )
