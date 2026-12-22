/** Horizontal bars from 0 to 100, values written beside them. */
export const Bars = ({
  items,
  unit = '',
}: {
  items: { label: string; value: number }[]
  unit?: string
}) => (
  <dl className="bars">
    {items.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>
          <span className="track">
            <span className="fill" style={{ width: `${value}%` }} />
          </span>
          <span className="value">
            {Math.round(value)}
            {unit}
          </span>
        </dd>
      </div>
    ))}
  </dl>
)
