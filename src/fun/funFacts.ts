import {
  DURATIONS,
  PowerCurve,
  resampleToOneHertz,
  Ride,
} from '../engine/powerCurve'

/** Mechanical work and climbing over the selected rides */
export interface Totals {
  rideCount: number
  kilojoules: number
  ascent: number
}

export const sumRides = (rides: Ride[]): Totals =>
  rides.reduce(
    (totals, ride) => ({
      rideCount: totals.rideCount + 1,
      kilojoules:
        totals.kilojoules +
        resampleToOneHertz(ride.time, ride.watts).reduce((a, b) => a + b, 0) /
          1000,
      ascent: totals.ascent + (ride.ascent ?? 0),
    }),
    { rideCount: 0, kilojoules: 0, ascent: 0 }
  )

const EVEREST_METRES = 8849
const TOASTER_WATTS = 900
const CROISSANT_KCAL = 230

export const everests = ({ ascent }: Totals) => ascent / EVEREST_METRES
export const toasters = (watts: number) => watts / TOASTER_WATTS
/**
 * A cyclist's body turns about 24% of its energy into work, so 1 kJ on the
 * pedals costs about 1 kcal of food.
 */
export const croissants = ({ kilojoules }: Totals) =>
  kilojoules / CROISSANT_KCAL

const ALPE_D_HUEZ = { metres: 13_800, slope: 0.081 }
const BIKE_AND_KIT_KG = 9
const ROLLING_RESISTANCE = 0.004
/** Drag area on the hoods (m²) times half the air density at 1,300 m */
const HALF_RHO_CDA = 0.5 * 1.08 * 0.32
const DRIVETRAIN_EFFICIENCY = 0.975
const GRAVITY = 9.81

/** Seconds to climb Alpe d'Huez at a steady power, without wind. */
export const alpeDHuezSeconds = (watts: number, riderKg: number): number => {
  const angle = Math.atan(ALPE_D_HUEZ.slope)
  const weight = (riderKg + BIKE_AND_KIT_KG) * GRAVITY
  const resistance =
    weight * (Math.sin(angle) + ROLLING_RESISTANCE * Math.cos(angle))
  const needed = (speed: number) =>
    (resistance * speed + HALF_RHO_CDA * speed ** 3) / DRIVETRAIN_EFFICIENCY

  let [low, high] = [0, 30]
  for (let i = 0; i < 40; i++) {
    const speed = (low + high) / 2
    if (needed(speed) > watts) high = speed
    else low = speed
  }
  return ALPE_D_HUEZ.metres / low
}

/** The day that still holds the most records, if one day holds at least two. */
export const dayOfGrace = (
  curve: PowerCurve
): { date: Date; records: number } | undefined => {
  const days = new Map<string, { date: Date; records: number }>()
  for (const duration of DURATIONS) {
    const effort = curve[duration]
    if (!effort) continue
    const day = days.get(effort.rideId) ?? { date: effort.date, records: 0 }
    days.set(effort.rideId, { ...day, records: day.records + 1 })
  }
  const best = [...days.values()].sort((a, b) => b.records - a.records)[0]
  return best && best.records > 1 ? best : undefined
}
