/** Power engine: pure functions, independent from where the rides come from. */

export const DURATIONS = [
  5, 15, 30, 60, 120, 300, 600, 1200, 1800, 3600,
] as const
export type Duration = (typeof DURATIONS)[number]

export interface Ride {
  id: string
  date: Date
  /** false when the power is estimated rather than measured */
  hasPowerMeter: boolean
  /** Seconds since the start, strictly increasing, one per watts sample */
  time: number[]
  watts: (number | null)[]
  /** Metres climbed, when the device measured it */
  ascent?: number
}

export interface BestEffort {
  watts: number
  rideId: string
  date: Date
}

export type PowerCurve = Partial<Record<Duration, BestEffort>>

/** Longer gaps are pauses and count as 0 W; shorter ones are lost samples. */
const MAX_DROPOUT_SECONDS = 5
/** Above any known human sprint: sensor glitch */
const MAX_PLAUSIBLE_WATTS = 2600
const DAY_IN_MS = 24 * 60 * 60 * 1000

/** Recordings skip seconds (pauses, smart recording): rebuild one sample per second. */
export const resampleToOneHertz = (
  time: number[],
  watts: (number | null)[]
): number[] => {
  if (time.length !== watts.length)
    throw new Error('time and watts must have the same length')

  const samples: number[] = []
  time.forEach((t, i) => {
    if (i > 0) {
      const gap = t - time[i - 1]
      if (gap <= 0) throw new Error('time must be strictly increasing')
      const filler =
        gap <= MAX_DROPOUT_SECONDS ? samples[samples.length - 1] : 0
      for (let s = 1; s < gap; s++) samples.push(filler)
    }
    const value = watts[i] ?? 0
    samples.push(value >= 0 && value <= MAX_PLAUSIBLE_WATTS ? value : 0)
  })
  return samples
}

/** Best average over `seconds`, or undefined when the ride is too short. */
export const bestAveragePower = (
  samples: number[],
  seconds: number
): number | undefined => {
  if (samples.length < seconds) return undefined

  let sum = 0
  for (let i = 0; i < seconds; i++) sum += samples[i]
  let best = sum
  for (let i = seconds; i < samples.length; i++) {
    sum += samples[i] - samples[i - seconds]
    if (sum > best) best = sum
  }
  return best / seconds
}

/** Riders spread their records over a whole season: look back 12 months. */
export const PROFILE_WINDOW_DAYS = 365

export const profileWindowStart = (now: Date): Date =>
  new Date(now.getTime() - PROFILE_WINDOW_DAYS * DAY_IN_MS)

export const selectRides = (rides: Ride[], now: Date): Ride[] =>
  rides.filter(
    ({ hasPowerMeter, date }) =>
      hasPowerMeter && date >= profileWindowStart(now) && date <= now
  )

export const buildPowerCurve = (rides: Ride[]): PowerCurve => {
  const curve: PowerCurve = {}
  for (const ride of rides) {
    const samples = resampleToOneHertz(ride.time, ride.watts)
    for (const duration of DURATIONS) {
      const watts = bestAveragePower(samples, duration)
      if (watts && watts > (curve[duration]?.watts ?? 0))
        curve[duration] = { watts, rideId: ride.id, date: ride.date }
    }
  }
  return curve
}
