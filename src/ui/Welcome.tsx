import { useState } from 'react'
import { mixName, useT } from '../i18n'
import { Challenge } from '../share/challenge'
import { jerseyUrl } from './jersey'

const PELOTON = [
  'sprinter',
  'climber',
  'all-rounder',
  'puncheur',
  'rouleur',
] as const

export const Welcome = ({
  challenge,
  onQuiz,
  onWatts,
  onFiles,
  error,
}: {
  challenge?: Challenge
  onQuiz: () => void
  onWatts: () => void
  onFiles: (files: File[]) => void
  error?: string
}) => {
  const { t } = useT()
  return (
    <main className="welcome">
      <section className="pitch">
        {challenge ? (
          <>
            <img className="rival" src={jerseyUrl(challenge.mix)} alt="" />
            <h1 className="challenge">
              {t.challengedBy(challenge.name, mixName(t, challenge.mix))}
            </h1>
            <p className="note">{t.challengeSource(challenge.measured)}</p>
          </>
        ) : (
          <h1>{t.title}</h1>
        )}
        <p className="lead">{t.intro}</p>
        <div className="actions">
          <button onClick={onQuiz}>{t.startQuiz}</button>
          <button className="quiet" onClick={onWatts}>
            {t.haveWatts}
          </button>
        </div>
      </section>
      {!challenge && (
        <div className="peloton" aria-hidden="true">
          {PELOTON.map((type) => (
            <img key={type} src={jerseyUrl({ type })} alt="" />
          ))}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <details className="files" open={!!error}>
        <summary>{t.haveFiles}</summary>
        <DropZone onFiles={onFiles} />
        <p className="note">{t.privacy}</p>
        <h2>{t.howTitle}</h2>
        <ul>
          {t.how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </main>
  )
}

const DropZone = ({ onFiles }: { onFiles: (files: File[]) => void }) => {
  const { t } = useT()
  const [dragging, setDragging] = useState(false)
  return (
    <label
      className={dragging ? 'drop dragging' : 'drop'}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        onFiles([...event.dataTransfer.files])
      }}
    >
      <strong>{t.drop}</strong>
      <span>{t.dropFormats}</span>
      <span className="button">{t.browse}</span>
      <input
        type="file"
        multiple
        accept=".fit,.gz,.zip"
        onChange={(event) => onFiles([...(event.target.files ?? [])])}
      />
    </label>
  )
}
