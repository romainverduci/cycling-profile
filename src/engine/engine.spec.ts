import {
  bestAveragePower,
  buildPowerCurve,
  PowerCurve,
  resampleToOneHertz,
  Ride,
  selectRides,
} from './powerCurve'
import { computeRiderProfile } from './riderProfile'
import { extractCogganPowerData } from '../extractCogganPowerData/extractCogganPowerData'
import { mockedPowerStreams } from '../extractCogganPowerData/mockedPowerStreams'

const now = new Date('2026-06-30T12:00:00Z')
const ride = (overrides: Partial<Ride> = {}): Ride => ({
  id: 'a',
  date: new Date('2026-06-01T12:00:00Z'),
  hasPowerMeter: true,
  time: Array.from({ length: 60 }, (_, i) => i),
  watts: Array(60).fill(200),
  ...overrides,
})

describe('power curve', () => {
  test('counts pauses as 0 W and fills short dropouts', () => {
    expect(resampleToOneHertz([0, 1, 4], [100, 200, 300])).toEqual([
      100, 200, 200, 200, 300,
    ])
    expect(resampleToOneHertz([0, 10], [100, 300])).toEqual([
      100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 300,
    ])
  })

  test('ignores sensor glitches and missing values', () => {
    expect(resampleToOneHertz([0, 1, 2], [9999, null, 250])).toEqual([
      0, 0, 250,
    ])
  })

  test('finds the best window, including the last one', () => {
    expect(bestAveragePower([100, 100, 300, 500], 2)).toBe(400)
    expect(bestAveragePower([100], 2)).toBeUndefined()
  })

  test('matches the original algorithm on a real recording', () => {
    const watts = mockedPowerStreams.find((s) => s.type === 'watts')!.data
    const old = extractCogganPowerData(mockedPowerStreams)
    for (const d of [5, 60, 300, 1200] as const)
      expect(Math.round(bestAveragePower(watts, d)!)).toBe(old[d])
  })

  test('keeps only recent rides with a power meter', () => {
    const rides = [
      ride({ id: 'ok' }),
      ride({ id: 'estimated', hasPowerMeter: false }),
      ride({ id: 'old', date: new Date('2025-06-01') }),
    ]
    expect(selectRides(rides, now).map((r) => r.id)).toEqual(['ok'])
  })

  test('remembers which ride holds each record', () => {
    const curve = buildPowerCurve([
      ride(),
      ride({ id: 'b', watts: Array(60).fill(300) }),
    ])
    expect(curve[60]).toMatchObject({ watts: 300, rideId: 'b' })
    expect(curve[300]).toBeUndefined()
  })
})

describe('rider profile', () => {
  /** W/kg over 5 s, 1 min, 5 min and 20 min */
  const profile = (
    [s5, s60, s300, s1200]: number[],
    weight = 65,
    rideCount = 30
  ) => {
    const effort = (wkg: number) => ({
      watts: wkg * weight,
      rideId: 'a',
      date: now,
    })
    const curve: PowerCurve = {
      5: effort(s5),
      60: effort(s60),
      300: effort(s300),
      1200: effort(s1200),
    }
    return computeRiderProfile(curve, { weight, sex: 'M', rideCount })!
  }

  test.each([
    ['sprinter', [20, 8, 4.3, 3.5], 75],
    ['puncheur', [15, 9.5, 5.6, 4], 65],
    ['climber', [13, 7, 5, 5.3], 60],
    ['rouleur', [13, 7, 5, 5.3], 80],
    ['all-rounder', [17.1, 8.55, 4.95, 4.37], 70],
    ['all-rounder', [13, 6.8, 3.36, 2.95], 70],
  ])('recognises a %s', (type, efforts, weight) => {
    expect(profile(efforts, weight).type).toBe(type)
  })

  test('shares add up to 1 and follow the strongest trait', () => {
    const { shares } = profile([20, 8, 4.3, 3.5], 75)
    const total = Object.values(shares).reduce((a, b) => a + b, 0)
    expect(total).toBeCloseTo(1)
    expect(Math.max(...Object.values(shares))).toBe(shares.sprinter)
  })

  test('keeps the same two traits when a few watts swap their order', () => {
    const a = profile([15, 8.2, 5.45, 4.35], 65)
    const b = profile([15, 8.2, 5.45, 4.55], 65)
    expect([a.type, a.secondaryType]).toEqual(['puncheur', 'climber'])
    expect([b.type, b.secondaryType]).toEqual(['climber', 'puncheur'])
    expect(a.closeCall && b.closeCall).toBe(true)
    expect(a.confidence).toBe('medium')
  })

  test('flags a rider who never sprints', () => {
    const result = profile([7, 6.5, 5, 4.2])
    expect(result.untested).toEqual(['sprint'])
    expect(result.confidence).toBe('medium')
  })

  test('is less confident with few rides', () => {
    expect(profile([17, 8.5, 5, 4.4], 70, 3).confidence).toBe('medium')
  })

  test('refuses to guess without weight or a 20 min effort', () => {
    const rider = { weight: 70, sex: 'M' as const, rideCount: 30 }
    expect(computeRiderProfile({}, rider)).toBeUndefined()
    const effort = { watts: 300, rideId: 'a', date: now }
    const curve = { 5: effort, 60: effort, 300: effort, 1200: effort }
    expect(computeRiderProfile(curve, { ...rider, weight: 0 })).toBeUndefined()
  })
})
