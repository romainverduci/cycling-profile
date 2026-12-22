import { Sex } from '../engine/riderProfile'
import { useT } from '../i18n'

export interface RiderInput {
  weight: string
  sex: Sex
}

export const parseWeight = (text: string): number | undefined => {
  const weight = Number(text.replace(',', '.'))
  return weight >= 30 && weight <= 200 ? weight : undefined
}

export const RiderForm = ({
  value,
  onChange,
}: {
  value: RiderInput
  onChange: (value: RiderInput) => void
}) => {
  const { t } = useT()
  return (
    <form className="rider" onSubmit={(event) => event.preventDefault()}>
      <label>
        {t.weight}
        <input
          inputMode="decimal"
          autoComplete="off"
          value={value.weight}
          aria-invalid={value.weight !== '' && !parseWeight(value.weight)}
          onChange={(e) => onChange({ ...value, weight: e.target.value })}
        />
      </label>
      <fieldset>
        <legend>{t.scale}</legend>
        {(['M', 'F'] as const).map((sex) => (
          <label key={sex}>
            <input
              type="radio"
              name="sex"
              checked={value.sex === sex}
              onChange={() => onChange({ ...value, sex })}
            />
            <span>{sex === 'M' ? t.men : t.women}</span>
          </label>
        ))}
      </fieldset>
    </form>
  )
}
