import { expect, test } from 'vitest'
import { TRAITS } from '../engine/riderProfile'
import { STRINGS } from '../i18n'
import { guessFromAnswers, QUESTIONS } from './quiz'

test('every question offers each trait once, with a text in both languages', () => {
  for (const traits of QUESTIONS)
    expect([...traits].sort()).toEqual([...TRAITS].sort())
  for (const { quiz } of Object.values(STRINGS))
    expect(quiz.questions).toHaveLength(QUESTIONS.length)
})

test('guesses the main and secondary types', () => {
  expect(
    guessFromAnswers(['climber', 'climber', 'puncheur', 'climber', 'puncheur'])
  ).toEqual({
    type: 'climber',
    secondaryType: 'puncheur',
    shares: { sprinter: 0, puncheur: 0.4, climber: 0.6, rouleur: 0 },
  })
})

test('first pick wins a tie, and a tied runner-up is not singled out', () => {
  const tie = guessFromAnswers([
    'rouleur',
    'sprinter',
    'sprinter',
    'rouleur',
    'climber',
  ])
  expect([tie.type, tie.secondaryType]).toEqual(['rouleur', 'sprinter'])
  const spread = guessFromAnswers([
    'rouleur',
    'rouleur',
    'sprinter',
    'rouleur',
    'climber',
  ])
  expect([spread.type, spread.secondaryType]).toEqual(['rouleur', undefined])
})

test('picking a bit of everything makes an all-rounder', () => {
  const answers = [...TRAITS, 'climber' as const]
  expect(guessFromAnswers(answers).type).toBe('all-rounder')
})
