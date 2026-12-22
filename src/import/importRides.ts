import { BlobReader, BlobWriter, configure, ZipReader } from '@zip.js/zip.js'
import { Ride } from '../engine/powerCurve'
import { parseFit, SkipReason } from './parseFit'

configure({ useWebWorkers: false })

export interface ImportResult {
  rides: Ride[]
  skipped: Partial<Record<SkipReason, number>>
}

interface Source {
  name: string
  read: () => Promise<Blob>
}

const isActivity = (name: string) => /\.(fit|gpx|tcx)(\.gz)?$/i.test(name)
const isFit = (name: string) => /\.fit(\.gz)?$/i.test(name)

/**
 * Imports .fit files and Strava export archives, all in the browser.
 * Archives can weigh several GB: only their activity files are read, one at a
 * time, and rides older than `since` are dropped straight away.
 */
export const importRides = async (
  files: File[],
  since: Date,
  onProgress?: (done: number, total: number) => void
): Promise<ImportResult> => {
  const rides = new Map<string, Ride>()
  const skipped: ImportResult['skipped'] = {}
  const skip = (reason: SkipReason) =>
    (skipped[reason] = (skipped[reason] ?? 0) + 1)

  const archives: ZipReader<unknown>[] = []
  const sources: Source[] = []
  try {
    for (const file of files) {
      if (!/\.zip$/i.test(file.name)) {
        sources.push({ name: file.name, read: async () => file })
        continue
      }
      const archive = new ZipReader(new BlobReader(file))
      archives.push(archive)
      const entries = await archive.getEntries().catch(() => undefined)
      if (!entries) {
        skip('unreadable')
        continue
      }
      for (const entry of entries)
        if (!entry.directory && isActivity(entry.filename))
          sources.push({
            name: entry.filename,
            read: () => entry.getData(new BlobWriter()),
          })
    }

    for (const [index, source] of sources.entries()) {
      const result = await readSource(source)
      if (typeof result === 'string') skip(result)
      else if (result.date < since) skip('too-old')
      else if (rides.has(result.id)) skip('duplicate')
      else rides.set(result.id, result)
      onProgress?.(index + 1, sources.length)
    }
  } finally {
    await Promise.all(archives.map((archive) => archive.close()))
  }
  return { rides: [...rides.values()], skipped }
}

const readSource = async ({
  name,
  read,
}: Source): Promise<Ride | SkipReason> => {
  if (!isFit(name)) return 'unsupported-format'
  try {
    const blob = await read()
    const content = /\.gz$/i.test(name)
      ? blob.stream().pipeThrough(new DecompressionStream('gzip'))
      : blob.stream()
    return await parseFit(await new Response(content).arrayBuffer())
  } catch {
    return 'unreadable'
  }
}
