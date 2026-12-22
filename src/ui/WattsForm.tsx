import { useState } from 'react'
import { formatDuration, useT } from '../i18n'
import { parseWeight, RiderFields, RiderInput } from './RiderForm'
import { ScreenTitle } from './RiderHero'

export const RECORDS = [5, 60, 300, 1200] as const
export type WattsInput = Record<(typeof RECORDS)[number], string>
export type Watts = Record<(typeof RECORDS)[number], number>

export const WattsForm = ({
  rider,
  onRiderChange,
  watts,
  onWattsChange,
  onDone,
}: {
  rider: RiderInput
  onRiderChange: (rider: RiderInput) => void
  watts: WattsInput
  onWattsChange: (watts: WattsInput) => void
  onDone: (watts: Watts) => void
}) => {
  const { t } = useT()
  const [error, setError] = useState<string>()

  const submit = () => {
    const values = RECORDS.map((seconds) =>
      Number(watts[seconds].trim().replace(',', '.') || NaN)
    )
    if (!values.every((value) => value >= 50 && value <= 2600))
      return setError(t.wattsRange)
    if (values.some((value, i) => i > 0 && value > values[i - 1]))
      return setError(t.wattsOrder)
    if (!parseWeight(rider.weight)) return setError(t.weightMissing)
    const [s5, s60, s300, s1200] = values
    onDone({ 5: s5, 60: s60, 300: s300, 1200: s1200 })
  }

  return (
    <main className="watts">
      <ScreenTitle>{t.wattsTitle}</ScreenTitle>
      <p className="lead">{t.wattsIntro}</p>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="records">
          {RECORDS.map((seconds) => (
            <label key={seconds}>
              {formatDuration(seconds)}
              <span className="unit">
                <input
                  inputMode="decimal"
                  autoComplete="off"
                  value={watts[seconds]}
                  onChange={(event) =>
                    onWattsChange({ ...watts, [seconds]: event.target.value })
                  }
                />
                W
              </span>
            </label>
          ))}
        </div>
        <div className="rider">
          <RiderFields value={rider} onChange={onRiderChange} />
        </div>
        {error && <p role="alert">{error}</p>}
        <button>{t.seeProfile}</button>
      </form>
      <details>
        <summary>{t.wattsWhereTitle}</summary>
        <ul>
          {t.wattsWhere.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </main>
  )
}
