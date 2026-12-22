import { useState } from 'react'
import { useT } from '../i18n'
import { jerseyUrl } from './jersey'
import { RiderForm, RiderInput } from './RiderForm'

const PELOTON = [
  'sprinter',
  'climber',
  'all-rounder',
  'puncheur',
  'rouleur',
] as const

export const Welcome = ({
  rider,
  onRiderChange,
  onFiles,
  onDemo,
  error,
}: {
  rider: RiderInput
  onRiderChange: (rider: RiderInput) => void
  onFiles: (files: File[]) => void
  onDemo: () => void
  error?: string
}) => {
  const { t } = useT()
  const [dragging, setDragging] = useState(false)
  return (
    <main className="welcome">
      <section className="pitch">
        <h1>{t.title}</h1>
        <p className="lead">{t.intro}</p>
        <div className="peloton" aria-hidden="true">
          {PELOTON.map((type) => (
            <img key={type} src={jerseyUrl({ type })} alt="" />
          ))}
        </div>
      </section>
      <section className="start">
        <RiderForm value={rider} onChange={onRiderChange} />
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
        {error && <p role="alert">{error}</p>}
        <button className="quiet" onClick={onDemo}>
          {t.demo}
        </button>
        <p className="note">{t.privacy}</p>
        <details>
          <summary>{t.howTitle}</summary>
          <ul>
            {t.how.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      </section>
    </main>
  )
}
