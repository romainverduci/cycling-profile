import { Ride } from './engine/powerCurve'

const DAY_IN_MS = 24 * 60 * 60 * 1000

/** A made-up rider, so visitors can see a result before exporting anything. */
export const DEMO_RIDER = { weight: 63, sex: 'M' as const }

/** [seconds, watts] of the hard effort in each ride */
const EFFORTS = [
  [5, 905],
  [15, 760],
  [30, 640],
  [60, 505],
  [120, 415],
  [300, 352],
  [600, 318],
  [1200, 296],
  [1800, 281],
  [3600, 262],
]

export const demoRides = (now: Date): Ride[] =>
  Array.from({ length: 40 }, (_, i) => {
    const [seconds, best] = EFFORTS[i % EFFORTS.length]
    const effort = i < EFFORTS.length ? best : best * 0.94
    const length = 2.5 * 3600
    return {
      id: `demo-${i}`,
      date: new Date(now.getTime() - (i * 8 + 3) * DAY_IN_MS),
      hasPowerMeter: true,
      time: Array.from({ length }, (_, t) => t),
      watts: Array.from({ length }, (_, t) =>
        t >= 3600 && t < 3600 + seconds
          ? effort
          : 165 + 45 * Math.sin(t / 90) * Math.sin(t / 700)
      ),
      ascent: 900 + (i % 5) * 220,
    }
  })
