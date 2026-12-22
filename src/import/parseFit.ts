import FitParser from 'fit-file-parser'
import { Ride } from '../engine/powerCurve'

export type SkipReason =
  | 'unsupported-format'
  | 'unreadable'
  | 'not-a-ride'
  | 'no-power-meter'
  | 'too-old'
  | 'duplicate'

/** Reads one decompressed .fit file. Unreadable files are reported, not thrown. */
export const parseFit = async (
  content: ArrayBuffer
): Promise<Ride | SkipReason> => {
  const fit = await new FitParser().parseAsync(content).catch(() => undefined)
  if (!fit) return 'unreadable'

  const sessions = fit.sessions ?? []
  if (!sessions.length || sessions.some((s) => s.sport !== 'cycling'))
    return 'not-a-ride'

  const records = (fit.records ?? []).filter((r) => r.timestamp)
  if (!records.length) return 'unreadable'

  const start = new Date(records[0].timestamp!).getTime()
  const time: number[] = []
  const watts: (number | null)[] = []
  for (const record of records) {
    const t = Math.round((new Date(record.timestamp!).getTime() - start) / 1000)
    // Some devices repeat a second or step back when their clock syncs
    if (time.length && t <= time[time.length - 1]) continue
    time.push(t)
    watts.push(record.power ?? null)
  }

  // A .fit file holds what the device recorded, never Strava's estimates
  if (!watts.some((w) => w)) return 'no-power-meter'
  return {
    id: `fit-${start}`,
    date: new Date(start),
    hasPowerMeter: true,
    time,
    watts,
    ascent: sessions.reduce((sum, s) => sum + (s.total_ascent ?? 0), 0),
  }
}
