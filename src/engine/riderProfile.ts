import { PowerCurve } from './powerCurve'

export type RiderType =
  | 'sprinter'
  | 'puncheur'
  | 'climber'
  | 'rouleur'
  | 'all-rounder'
export type Sex = 'M' | 'F'
export type Ability = 'sprint' | 'anaerobic' | 'vo2max' | 'threshold'
export type Confidence = 'high' | 'medium' | 'low'

export interface RiderProfile {
  type: RiderType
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
 * [untrained, world class] in W/kg, approximated from Coggan's power
 * profile table. To be checked against the published table before release.
 */
const REFERENCE: Record<Sex, Record<Ability, [number, number]>> = {
  M: {
    sprint: [10.2, 24.0],
    anaerobic: [5.6, 11.5],
    vo2max: [2.3, 7.6],
    threshold: [1.9, 6.4],
  },
  F: {
    sprint: [8.4, 19.4],
    anaerobic: [4.7, 9.3],
    vo2max: [2.0, 6.6],
    threshold: [1.6, 5.7],
  },
}

/**
 * Product choices, to be tuned on real riders.
 * With the same strength in long efforts, body mass is what separates a
 * climber (W/kg wins uphill) from a rouleur (absolute watts win on the flat).
 */
const CLIMBER_MAX_WEIGHT: Record<Sex, number> = { M: 70, F: 58 }
const ALL_ROUNDER_MAX_SPREAD = 10
const MIN_RIDES = 10

/** Below these ratios to FTP, the rider most likely never went all-out. */
const MIN_RATIO_TO_FTP = { sprint: 2, anaerobic: 1.3, vo2max: 1.08 }

const level = (value: number, [low, high]: [number, number]) =>
  Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100))

/** Returns undefined when the data cannot support a profile. */
export const computeRiderProfile = (
  curve: PowerCurve,
  rider: { weight: number; sex: Sex; rideCount: number }
): RiderProfile | undefined => {
  const { weight, sex, rideCount } = rider
  const [best5s, best1min, best5min, best20min] = [
    curve[5],
    curve[60],
    curve[300],
    curve[1200],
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
  const warnings = untested.length + (rideCount < MIN_RIDES ? 1 : 0)

  return {
    type: classify(levels, weight, sex),
    ftp,
    wattsPerKg,
    levels,
    confidence: warnings === 0 ? 'high' : warnings === 1 ? 'medium' : 'low',
    untested,
  }
}

/** The type comes from the shape of the profile, never from its overall level. */
const classify = (
  levels: Record<Ability, number>,
  weight: number,
  sex: Sex
): RiderType => {
  const short = levels.sprint
  const middle = (levels.anaerobic + levels.vo2max) / 2
  const long = levels.threshold
  const best = Math.max(short, middle, long)

  if (best - Math.min(short, middle, long) < ALL_ROUNDER_MAX_SPREAD)
    return 'all-rounder'
  if (best === short) return 'sprinter'
  if (best === middle) return 'puncheur'
  return weight <= CLIMBER_MAX_WEIGHT[sex] ? 'climber' : 'rouleur'
}
