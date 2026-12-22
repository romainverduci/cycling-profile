import { expect, test } from 'vitest'
import {
  Challenge,
  challengeUrl,
  parseChallenge,
  similarity,
} from './challenge'

const challenge: Challenge = {
  name: 'Zoé-Lou',
  measured: true,
  mix: {
    type: 'puncheur',
    secondaryType: 'climber',
    shares: { sprinter: 0.06, puncheur: 0.52, climber: 0.29, rouleur: 0.13 },
  },
}
const page = 'https://example.org/app/#old'
const hashOf = (url: string) => new URL(url).hash

test('a link gives back the same challenge', () => {
  const url = challengeUrl(challenge, page)
  expect(url).toBe('https://example.org/app/#defi=pc-w-6.52.29.13-Zo%C3%A9-Lou')
  expect(parseChallenge(hashOf(url))).toEqual(challenge)
})

test('works without a name or a secondary type', () => {
  const plain: Challenge = {
    name: '',
    measured: false,
    mix: {
      type: 'all-rounder',
      secondaryType: undefined,
      shares: { sprinter: 0.2, puncheur: 0.2, climber: 0.4, rouleur: 0.2 },
    },
  }
  expect(parseChallenge(hashOf(challengeUrl(plain, page)))).toEqual(plain)
})

test('ignores broken links and cleans names', () => {
  for (const hash of [
    '',
    '#defi=',
    '#defi=xx-w-6.52.29.13',
    '#defi=pp-w-6.52.29.13',
    '#defi=pc-w-90.90.90.90',
  ])
    expect(parseChallenge(hash)).toBeUndefined()
  expect(parseChallenge('#defi=p-q-0.100.0.0-%E0%A4%A')?.name).toBe('')
  expect(
    parseChallenge('#defi=p-q-0.100.0.0-<b>https://x.io aaaaaaaaaaaaaaaaaaaa')
      ?.name
  ).toBe('bhttpsx.io aaaaaaaaa')
})

test('compares two mixes', () => {
  expect(similarity(challenge.mix, challenge.mix)).toBeCloseTo(1)
  const sprinter = {
    ...challenge.mix,
    shares: { sprinter: 1, puncheur: 0, climber: 0, rouleur: 0 },
  }
  expect(similarity(challenge.mix, sprinter)).toBeCloseTo(0.06)
})
