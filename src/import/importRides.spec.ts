import { expect, test } from 'vitest'
import { gzipSync } from 'node:zlib'
import {
  BlobWriter,
  TextReader,
  Uint8ArrayReader,
  ZipWriter,
} from '@zip.js/zip.js'
import { FitBaseType, FitEncoder } from 'fit-file-parser'
import { importRides } from './importRides'

const start = new Date('2026-06-01T08:00:00Z')
const since = new Date('2026-01-01T00:00:00Z')
const CYCLING = 2
const RUNNING = 1

/** Builds a real .fit file, one record per [second, watts] */
const fit = (
  records: [number, number | null][],
  { sport = CYCLING, date = start } = {}
): Uint8Array<ArrayBuffer> => {
  const { Enum, Uint16, Uint32 } = FitBaseType
  const timestamp = (seconds: number) => ({
    number: 253,
    size: 4,
    baseType: Uint32,
    value: FitEncoder.toFitTimestamp(date) + seconds,
  })
  const encoder = new FitEncoder()
  encoder.writeMessage(0, [{ number: 0, size: 1, baseType: Enum, value: 4 }])
  for (const [seconds, watts] of records)
    encoder.writeMessage(20, [
      timestamp(seconds),
      { number: 7, size: 2, baseType: Uint16, value: watts ?? 0xffff },
    ])
  encoder.writeMessage(18, [
    timestamp(records.length),
    { number: 5, size: 1, baseType: Enum, value: sport },
    { number: 22, size: 2, baseType: Uint16, value: 850 },
  ])
  return new Uint8Array(encoder.close())
}

const zip = async (entries: Record<string, Uint8Array | string>) => {
  const writer = new ZipWriter(new BlobWriter())
  for (const [name, content] of Object.entries(entries))
    await writer.add(
      name,
      typeof content === 'string'
        ? new TextReader(content)
        : new Uint8ArrayReader(content)
    )
  return new File([await writer.close()], 'export.zip')
}

test('reads a .fit file, with pauses, repeated seconds and lost samples', async () => {
  const file = new File(
    [fit([[0, 200], [1, 210], [1, 999], [2, null], [60, 300]])], // prettier-ignore
    'ride.fit'
  )
  const { rides, skipped } = await importRides([file], since)
  expect(skipped).toEqual({})
  expect(rides).toEqual([
    {
      id: `fit-${start.getTime()}`,
      date: start,
      hasPowerMeter: true,
      time: [0, 1, 2, 60],
      watts: [200, 210, null, 300],
      ascent: 850,
    },
  ])
})

test('reads a Strava archive and explains what was left out', async () => {
  const ride = fit([[0, 200], [1, 210]]) // prettier-ignore
  const archive = await zip({
    'activities.csv': 'Activity ID',
    'media/photo.jpg': 'not read',
    'activities/1.fit.gz': gzipSync(ride),
    'activities/2.fit': ride,
    'activities/3.gpx.gz': gzipSync('<gpx/>'),
    'activities/4.fit.gz': gzipSync(fit([[0, 200]], { sport: RUNNING })),
    'activities/5.fit': fit([[0, null]]),
    'activities/6.fit': fit([[0, 200]], { date: new Date('2025-06-01') }),
    'activities/7.fit': 'broken',
  })
  const progress: number[] = []
  const { rides, skipped } = await importRides([archive], since, (done) =>
    progress.push(done)
  )
  expect(rides).toHaveLength(1)
  expect(skipped).toEqual({
    duplicate: 1,
    'unsupported-format': 1,
    'not-a-ride': 1,
    'no-power-meter': 1,
    'too-old': 1,
    unreadable: 1,
  })
  expect(progress).toEqual([1, 2, 3, 4, 5, 6, 7])
})

test('reports a broken archive instead of failing', async () => {
  const { rides, skipped } = await importRides(
    [new File(['broken'], 'export.zip')],
    since
  )
  expect(rides).toEqual([])
  expect(skipped).toEqual({ unreadable: 1 })
})
