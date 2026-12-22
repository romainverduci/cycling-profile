import { useState } from 'react'
import { RiderMix, Trait } from '../engine/riderProfile'
import { useT } from '../i18n'
import { guessFromAnswers, QUESTIONS } from '../quiz/quiz'
import { ScreenTitle } from './RiderHero'

export const Quiz = ({ onDone }: { onDone: (guess: RiderMix) => void }) => {
  const { t } = useT()
  const [answers, setAnswers] = useState<Trait[]>([])
  const index = answers.length
  const question = t.quiz.questions[index]

  const answer = (trait: Trait) => {
    const next = [...answers, trait]
    if (next.length === QUESTIONS.length) onDone(guessFromAnswers(next))
    else setAnswers(next)
  }

  return (
    <main className="quiz">
      <p className="note">{t.quiz.progress(index + 1, QUESTIONS.length)}</p>
      <progress max={QUESTIONS.length} value={index} aria-hidden="true" />
      <ScreenTitle key={index}>{question.ask}</ScreenTitle>
      <div className="answers">
        {QUESTIONS[index].map((trait) => (
          <button key={`${index}-${trait}`} onClick={() => answer(trait)}>
            {question.answers[trait]}
          </button>
        ))}
      </div>
      {index > 0 && (
        <button
          className="quiet"
          onClick={() => setAnswers(answers.slice(0, -1))}
        >
          {t.quiz.back}
        </button>
      )}
    </main>
  )
}
