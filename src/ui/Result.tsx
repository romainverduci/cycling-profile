import { useMemo, useState } from 'react'
import { buildPowerCurve, DURATIONS } from '../engine/powerCurve'
import {
  computeRiderProfile,
  RiderProfile,
  Trait,
} from '../engine/riderProfile'
import {
  alpeDHuezSeconds,
  croissants,
  dayOfGrace,
  everests,
  sumRides,
  toasters,
} from '../fun/funFacts'
import { formatClimbTime, formatDuration, useT } from '../i18n'
import { ImportResult } from '../import/importRides'
import { SkipReason } from '../import/parseFit'
import { Bars } from './Bars'
import { FAMILY, jerseyUrl } from './jersey'
import { PowerCurveChart } from './PowerCurveChart'
import { parseWeight, RiderForm, RiderInput } from './RiderForm'
import { downloadCard } from './shareCard'

const TRAITS: Trait[] = ['sprinter', 'puncheur', 'climber', 'rouleur']
const MIN_RIDES = 10

export const Result = ({
  imported: { rides, skipped },
  rider,
  onRiderChange,
  onRestart,
  isDemo,
}: {
  imported: ImportResult
  rider: RiderInput
  onRiderChange: (rider: RiderInput) => void
  onRestart: () => void
  isDemo: boolean
}) => {
  const { t } = useT()
  const curve = useMemo(() => buildPowerCurve(rides), [rides])
  const totals = useMemo(() => sumRides(rides), [rides])
  const weight = parseWeight(rider.weight)
  const profile =
    weight &&
    computeRiderProfile(curve, {
      weight,
      sex: rider.sex,
      rideCount: rides.length,
    })
  const reasons = Object.entries(skipped) as [SkipReason, number][]

  return (
    <main className="result">
      <div className="toolbar">
        <RiderForm value={rider} onChange={onRiderChange} />
        <button onClick={onRestart} className="quiet">
          {isDemo ? t.restart : t.restartAgain}
        </button>
      </div>
      {isDemo && <p className="banner">{t.demoBanner}</p>}
      {weight && profile ? (
        <Profile {...{ profile, curve, totals, weight }} />
      ) : (
        <section className="empty">
          <h1>{t.noProfileTitle}</h1>
          <p className="lead">
            {!rides.length
              ? t.noRides
              : !curve[1200]
                ? t.tooShort
                : t.weightMissing}
          </p>
        </section>
      )}
      {reasons.length > 0 && (
        <details className="skipped">
          <summary>
            {t.skippedTitle(reasons.reduce((sum, [, n]) => sum + n, 0))}
          </summary>
          <ul>
            {reasons.map(([reason, n]) => (
              <li key={reason}>
                {t.skipped[reason]} ({n})
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  )
}

const Profile = ({
  profile,
  curve,
  totals,
  weight,
}: {
  profile: RiderProfile
  curve: ReturnType<typeof buildPowerCurve>
  totals: ReturnType<typeof sumRides>
  weight: number
}) => {
  const { t, number, date } = useT()
  const [cardFailed, setCardFailed] = useState(false)
  const { type, secondaryType, shares, levels, ftp } = profile
  const name = secondaryType
    ? `${t.types[type]}-${t.types[secondaryType].toLowerCase()}`
    : t.types[type]
  const caveats = [
    profile.closeCall && t.closeCall,
    totals.rideCount < MIN_RIDES && t.fewRides(totals.rideCount),
    profile.untested.length > 0 &&
      t.untested(profile.untested.map((a) => t.abilities[a]).join(', ')),
  ].filter((caveat) => caveat !== false)
  const grace = dayOfGrace(curve)
  const facts: [string, string][] = [
    [formatClimbTime(alpeDHuezSeconds(ftp, weight)), t.alpe],
    [number(toasters(curve[5]!.watts), 1), t.toaster(number(curve[5]!.watts))],
    [number(croissants(totals)), t.croissant],
  ]
  if (totals.ascent > 0)
    facts.push([number(everests(totals), 1), t.everest(number(totals.ascent))])
  if (grace) facts.push([date(grace.date), t.grace(grace.records)])

  const saveCard = () => {
    setCardFailed(false)
    downloadCard(profile, {
      youAre: t.youAre,
      name,
      traits: TRAITS.map((trait) => [trait, t.types[trait]]),
      ftp: `${t.ftp} : ${number(ftp / weight, 1)} W/kg`,
      site: 'cycling-profile',
    }).catch(() => setCardFailed(true))
  }

  return (
    <>
      <section className="hero">
        <img src={jerseyUrl(profile)} alt="" />
        <div>
          <p className="you-are">{t.youAre}</p>
          <h1>{name}</h1>
          <p className="lead">
            {t.taglines[type]} {t.family(FAMILY[type])}
          </p>
          <dl className="figures">
            <div>
              <dt>{t.ftp}</dt>
              <dd>{number(ftp)} W</dd>
            </div>
            <div>
              <dt>{t.ftpPerKg}</dt>
              <dd>{number(ftp / weight, 1)} W/kg</dd>
            </div>
            <div>
              <dt>
                {t.rides}, {t.window}
              </dt>
              <dd>{number(totals.rideCount)}</dd>
            </div>
          </dl>
          <p className="confidence">
            <strong>{t.confidence[profile.confidence]}.</strong>{' '}
            {caveats.join(' ')}
          </p>
          <button className="button" onClick={saveCard}>
            {t.download}
          </button>
          {cardFailed && <p role="alert">{t.downloadFailed}</p>}
        </div>
      </section>

      <div className="columns">
        <section>
          <h2>{t.mixTitle}</h2>
          <Bars
            unit=" %"
            items={TRAITS.map((trait) => ({
              label: t.types[trait],
              value: shares[trait] * 100,
            }))}
          />
        </section>
        <section>
          <h2>{t.levelsTitle}</h2>
          <Bars
            items={(
              ['sprint', 'anaerobic', 'vo2max', 'threshold'] as const
            ).map((ability) => ({
              label: t.abilities[ability],
              value: levels[ability],
            }))}
          />
          <p className="note">{t.levelsNote}</p>
        </section>
      </div>

      <section>
        <h2>{t.curveTitle}</h2>
        <p className="note">{t.curveNote}</p>
        <PowerCurveChart curve={curve} weight={weight} />
        <details>
          <summary>{t.tableTitle}</summary>
          <table>
            <thead>
              <tr>
                <th>{t.duration}</th>
                <th>{t.power}</th>
                <th>{t.perKg}</th>
                <th>{t.day}</th>
              </tr>
            </thead>
            <tbody>
              {DURATIONS.map((seconds) => {
                const effort = curve[seconds]
                return (
                  effort && (
                    <tr key={seconds}>
                      <td>{formatDuration(seconds)}</td>
                      <td>{number(effort.watts)} W</td>
                      <td>{number(effort.watts / weight, 1)}</td>
                      <td>{date(effort.date)}</td>
                    </tr>
                  )
                )
              })}
            </tbody>
          </table>
        </details>
      </section>

      <section>
        <h2>{t.funTitle}</h2>
        <ul className="facts">
          {facts.map(([value, label]) => (
            <li key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
