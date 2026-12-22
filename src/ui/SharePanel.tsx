import { useState } from 'react'
import { RiderMix } from '../engine/riderProfile'
import { mixName, useT } from '../i18n'
import { challengeUrl, MAX_NAME_LENGTH } from '../share/challenge'
import { downloadCard } from './shareCard'

type Outcome = 'copied' | 'copy-failed' | 'card-failed'

export const SharePanel = ({
  mix,
  measured,
  cardNote,
  name,
  onNameChange,
}: {
  mix: RiderMix
  measured: boolean
  /** Small print on the downloaded card */
  cardNote: string
  name: string
  onNameChange: (name: string) => void
}) => {
  const { t } = useT()
  const [outcome, setOutcome] = useState<Outcome>()
  const url = challengeUrl({ name, mix, measured }, location.href)

  const share = async () => {
    setOutcome(undefined)
    if (navigator.share) {
      try {
        await navigator.share({ text: t.shareText(mixName(t, mix)), url })
        return
      } catch (error) {
        // Closing the share sheet is a choice, not a failure
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setOutcome('copied')
    } catch {
      setOutcome('copy-failed')
    }
  }

  return (
    <section className="share">
      <h2>{t.shareTitle}</h2>
      <div className="share-row">
        <label>
          {t.name}
          <input
            type="text"
            autoComplete="given-name"
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
          />
        </label>
        <button onClick={share}>{t.share}</button>
        <button
          className="quiet"
          onClick={() => {
            setOutcome(undefined)
            downloadCard(mix, {
              youAre: t.youAre,
              name: mixName(t, mix),
              types: t.types,
              note: cardNote,
            }).catch(() => setOutcome('card-failed'))
          }}
        >
          {t.download}
        </button>
      </div>
      <div role="status">
        {outcome === 'copied' && <p>{t.copied}</p>}
        {outcome === 'copy-failed' && (
          <label>
            {t.copyFailed}
            <input
              className="link"
              readOnly
              value={url}
              onFocus={(event) => event.target.select()}
            />
          </label>
        )}
        {outcome === 'card-failed' && <p>{t.downloadFailed}</p>}
      </div>
      <p className="note">{t.shareNote}</p>
    </section>
  )
}
