import { expect, test } from 'vitest'
import { alpeDHuezSeconds, dayOfGrace, sumRides } from './funFacts'

test("Alpe d'Huez times are realistic", () => {
  const minutes = (watts: number, kg: number) =>
    alpeDHuezSeconds(watts, kg) / 60
  // About an hour at 4 W/kg, about 40 minutes for the best climbers
  expect(minutes(280, 70)).toBeGreaterThan(50)
  expect(minutes(280, 70)).toBeLessThan(60)
  expect(minutes(400, 62)).toBeGreaterThan(34)
  expect(minutes(400, 62)).toBeLessThan(41)
})

test('sums work and climbing', () => {
  const ride = {
    id: 'a',
    date: new Date(),
    hasPowerMeter: true,
    time: [0, 1],
    watts: [400, 600],
    ascent: 100,
  }
  expect(sumRides([ride, { ...ride, ascent: undefined }])).toEqual({
    rideCount: 2,
    kilojoules: 2,
    ascent: 100,
  })
})

test('finds the day with the most records', () => {
  const [a, b] = [new Date('2026-05-01'), new Date('2026-06-01')]
  const curve = {
    5: { watts: 900, rideId: 'a', date: a },
    60: { watts: 500, rideId: 'b', date: b },
    300: { watts: 350, rideId: 'b', date: b },
  }
  expect(dayOfGrace(curve)).toEqual({ date: b, records: 2 })
  expect(dayOfGrace({ 5: curve[5] })).toBeUndefined()
})
