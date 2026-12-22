import { RiderMix, Trait, TRAITS } from '../engine/riderProfile'

/** For each question, the trait behind each answer. Texts live in i18n. */
export const QUESTIONS: Trait[][] = [
  ['puncheur', 'climber', 'sprinter', 'rouleur'],
  ['rouleur', 'sprinter', 'climber', 'puncheur'],
  ['sprinter', 'rouleur', 'puncheur', 'climber'],
  ['climber', 'puncheur', 'rouleur', 'sprinter'],
  ['rouleur', 'climber', 'sprinter', 'puncheur'],
]

/** Turns the trait picked at each question into a guess. */
export const guessFromAnswers = (answers: Trait[]): RiderMix => {
  const count = (trait: Trait) => answers.filter((a) => a === trait).length
  const shares = Object.fromEntries(
    TRAITS.map((trait) => [trait, count(trait) / answers.length])
  ) as Record<Trait, number>

  if (TRAITS.every((trait) => count(trait) > 0))
    return { type: 'all-rounder', shares }

  // On a tie, the trait picked first wins
  const [first, second, third] = [...TRAITS].sort(
    (a, b) => count(b) - count(a) || answers.indexOf(a) - answers.indexOf(b)
  )
  const secondStandsOut = count(second) > count(third)
  return {
    type: first,
    secondaryType: secondStandsOut ? second : undefined,
    shares,
  }
}
