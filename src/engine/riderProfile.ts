import { Duration } from './powerCurve'

export type Trait = 'sprinter' | 'puncheur' | 'climber' | 'rouleur'
export type RiderType = Trait | 'all-rounder'
export type Sex = 'M' | 'F'
export type Ability = 'sprint' | 'anaerobic' | 'vo2max' | 'threshold'
export type Confidence = 'high' | 'medium' | 'low'

export const TRAITS: Trait[] = ['sprinter', 'puncheur', 'climber', 'rouleur']

/** What kind of rider someone is, measured or guessed */
export interface RiderMix {
  type: RiderType
  /** Second strong trait, as in "puncheur-climber" */
  secondaryType?: Trait
  /** Fractions adding up to 1 */
  shares: Record<Trait, number>
}

export interface RiderProfile extends RiderMix {
  /** The two best traits are so close that a few watts or kilos could swap them */
  closeCall: boolean
  /** Estimated from the best 20 minutes, in watts */
  ftp: number
  wattsPerKg: Record<Ability, number>
  /** 0 = untrained, 100 = world class */
  levels: Record<Ability, number>
  confidence: Confidence
  /** Abilities with no visible all-out effort: their level is likely too low */
  untested: Ability[]
}

/**
 * [lowest, world class] in W/kg from Coggan's power profile table.
 * World class values and the 5 min lows match published copies of the table.
 * The other lows are approximations, still to be checked against the original.
 */
const REFERENCE: Record<Sex, Record<Ability, [number, number]>> = {
  M: {
    sprint: [10.2, 24.04],
    anaerobic: [5.6, 11.5],
    vo2max: [2.33, 7.6],
    threshold: [1.9, 6.4],
  },
  F: {
    sprint: [8.4, 19.42],
    anaerobic: [4.7, 9.29],
    vo2max: [1.89, 6.61],
    threshold: [1.6, 5.69],
  },
}

/*
 * Product choices, to be tuned on real riders.
 */

/**
 * With the same strength in long efforts, body mass is what separates a
 * climber (W/kg wins uphill) from a rouleur (absolute watts win on the flat).
 * At the pivot weight a rider is half and half, and fully one or the other
 * once `WEIGHT_RANGE` kilos away from it.
 */
const PIVOT_WEIGHT: Record<Sex, number> = { M: 70, F: 58 }
const WEIGHT_RANGE = 8
/** Level points needed to weigh e times more in the mix: lower = more clear-cut */
const MIX_SOFTNESS = 8
const MIN_SECONDARY_SHARE = 0.2
const CLOSE_LEVELS = 5
const CLOSE_WEIGHT = 2
const ALL_ROUNDER_MAX_SPREAD = 10
export const MIN_RIDES = 10

/** Below these ratios to FTP, the rider most likely never went all-out. */
const MIN_RATIO_TO_FTP = { sprint: 2, anaerobic: 1.3, vo2max: 1.08 }

const level = (value: number, [low, high]: [number, number]) =>
  Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100))

/** Returns undefined when the data cannot support a profile. */
export const computeRiderProfile = (
  efforts: Partial<Record<Duration, { watts: number }>>,
  rider: {
    weight: number
    sex: Sex
    /** Unknown when watts were typed in */ rideCount?: number
  }
): RiderProfile | undefined => {
  const { weight, sex, rideCount } = rider
  const [best5s, best1min, best5min, best20min] = [
    efforts[5],
    efforts[60],
    efforts[300],
    efforts[1200],
  ]
  if (!(weight > 0) || !best5s || !best1min || !best5min || !best20min)
    return undefined

  const ftp = best20min.watts * 0.95
  const wattsPerKg = {
    sprint: best5s.watts / weight,
    anaerobic: best1min.watts / weight,
    vo2max: best5min.watts / weight,
    threshold: ftp / weight,
  }
  const reference = REFERENCE[sex]
  const levels = {
    sprint: level(wattsPerKg.sprint, reference.sprint),
    anaerobic: level(wattsPerKg.anaerobic, reference.anaerobic),
    vo2max: level(wattsPerKg.vo2max, reference.vo2max),
    threshold: level(wattsPerKg.threshold, reference.threshold),
  }

  const untested = (['sprint', 'anaerobic', 'vo2max'] as const).filter(
    (ability) =>
      wattsPerKg[ability] / wattsPerKg.threshold < MIN_RATIO_TO_FTP[ability]
  )
  const mix = mixTraits(levels, weight - PIVOT_WEIGHT[sex])
  const warnings =
    untested.length +
    (rideCount !== undefined && rideCount < MIN_RIDES ? 1 : 0) +
    (mix.closeCall ? 1 : 0)

  return {
    ...mix,
    ftp,
    wattsPerKg,
    levels,
    confidence: warnings === 0 ? 'high' : warnings === 1 ? 'medium' : 'low',
    untested,
  }
}

/** The mix comes from the shape of the profile, never from its overall level. */
const mixTraits = (
  levels: Record<Ability, number>,
  kilosAbovePivot: number
): RiderMix & { closeCall: boolean } => {
  const short = levels.sprint
  const middle = (levels.anaerobic + levels.vo2max) / 2
  const long = levels.threshold
  const [best, second, worst] = [short, middle, long].sort((a, b) => b - a)

  const weigh = (value: number) => Math.exp((value - best) / MIX_SOFTNESS)
  const total = weigh(short) + weigh(middle) + weigh(long)
  const rouleurPart = Math.min(
    1,
    Math.max(0, 0.5 + kilosAbovePivot / (2 * WEIGHT_RANGE))
  )
  const shares = {
    sprinter: weigh(short) / total,
    puncheur: weigh(middle) / total,
    climber: (weigh(long) * (1 - rouleurPart)) / total,
    rouleur: (weigh(long) * rouleurPart) / total,
  }

  if (best - worst < ALL_ROUNDER_MAX_SPREAD)
    return { type: 'all-rounder', shares, closeCall: false }

  const longType = kilosAbovePivot <= 0 ? 'climber' : 'rouleur'
  const type =
    best === short ? 'sprinter' : best === middle ? 'puncheur' : longType
  const [runnerUp] = TRAITS.filter((trait) => trait !== type).sort(
    (a, b) => shares[b] - shares[a]
  )

  return {
    type,
    secondaryType:
      shares[runnerUp] >= MIN_SECONDARY_SHARE ? runnerUp : undefined,
    shares,
    closeCall:
      best - second < CLOSE_LEVELS ||
      (type === longType && Math.abs(kilosAbovePivot) < CLOSE_WEIGHT),
  }
}
