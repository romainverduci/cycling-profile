import { ReactNode, useMemo } from 'react'
import { buildPowerCurve, DURATIONS, PowerCurve } from '../engine/powerCurve'
import {
  computeRiderProfile,
  MIN_RIDES,
  RiderMix,
  RiderProfile,
  TRAITS,
} from '../engine/riderProfile'
import {
  alpeDHuezSeconds,
  croissants,
  dayOfGrace,
  everests,
  sumRides,
  toasters,
  Totals,
} from '../fun/funFacts'
import { formatClimbTime, formatDuration, mixName, useT } from '../i18n'
import { ImportResult } from '../import/importRides'
import { SkipReason } from '../import/parseFit'
import { Challenge } from '../share/challenge'
import { Bars } from './Bars'
import { PowerCurveChart } from './PowerCurveChart'
import { parseWeight, RiderForm, RiderInput } from './RiderForm'
import { RiderHero, ScreenTitle } from './RiderHero'
import { SharePanel } from './SharePanel'
import { Versus } from './Versus'
import { Watts } from './WattsForm'

/** What every result page needs, wherever the profile comes from */
export interface Social {
  guess?: RiderMix
  challenge?: Challenge
  name: string
  onNameChange: (name: string) => void
}

export const QuizResult = ({
  mix,
  social,
  onVerify,
  onRedo,
}: {
  mix: RiderMix
  social: Social
  onVerify: () => void
  onRedo: () => void
}) => {
  const { t } = useT()
  return (
    <main className="result">
      <RiderHero mix={mix}>
        <p className="confidence">{t.guess}</p>
        <div className="actions">
          <button onClick={onVerify}>{t.verify}</button>
          <button className="quiet" onClick={onRedo}>
            {t.redoQuiz}
          </button>
        </div>
      </RiderHero>
      {social.challenge && <Versus mix={mix} challenge={social.challenge} />}
      <SharePanel
        mix={mix}
        measured={false}
        cardNote={t.challengeSource(false)}
        name={social.name}
        onNameChange={social.onNameChange}
      />
      <MixSection mix={mix} />
    </main>
  )
}

export const WattsResult = ({
  watts,
  rider,
  social,
  onEdit,
}: {
  watts: Watts
  rider: RiderInput
  social: Social
  onEdit: () => void
}) => {
  const { t } = useT()
  const weight = parseWeight(rider.weight)!
  const profile = computeRiderProfile(
    {
      5: { watts: watts[5] },
      60: { watts: watts[60] },
      300: { watts: watts[300] },
      1200: { watts: watts[1200] },
    },
    { weight, sex: rider.sex }
  )!
  return (
    <main className="result">
      <MeasuredProfile
        profile={profile}
        weight={weight}
        sprintWatts={watts[5]}
        social={social}
        actions={
          <button className="quiet" onClick={onEdit}>
            {t.editWatts}
          </button>
        }
      />
    </main>
  )
}

export const FilesResult = ({
  imported: { rides, skipped },
  rider,
  onRiderChange,
  social,
}: {
  imported: ImportResult
  rider: RiderInput
  onRiderChange: (rider: RiderInput) => void
  social: Social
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
      <RiderForm value={rider} onChange={onRiderChange} />
      {weight && profile ? (
        <MeasuredProfile
          profile={profile}
          weight={weight}
          sprintWatts={curve[5]!.watts}
          social={social}
          history={{ curve, totals }}
        />
      ) : (
        <section>
          <ScreenTitle>{t.noProfileTitle}</ScreenTitle>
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

const MeasuredProfile = ({
  profile,
  weight,
  sprintWatts,
  social: { guess, challenge, name, onNameChange },
  history,
  actions,
}: {
  profile: RiderProfile
  weight: number
  sprintWatts: number
  social: Social
  /** Only known when rides were imported */
  history?: { curve: PowerCurve; totals: Totals }
  actions?: ReactNode
}) => {
  const { t, number, date } = useT()
  const { levels, ftp } = profile
  const rideCount = history?.totals.rideCount
  const caveats = [
    profile.closeCall && t.closeCall,
    rideCount !== undefined && rideCount < MIN_RIDES && t.fewRides(rideCount),
    profile.untested.length > 0 &&
      t.untested(profile.untested.map((a) => t.abilities[a]).join(', ')),
  ].filter((caveat) => caveat !== false)

  const facts: [string, string][] = [
    [formatClimbTime(alpeDHuezSeconds(ftp, weight)), t.alpe],
    [number(toasters(sprintWatts), 1), t.toaster(number(sprintWatts))],
  ]
  if (history) {
    const { curve, totals } = history
    const grace = dayOfGrace(curve)
    facts.push([number(croissants(totals)), t.croissant])
    if (totals.ascent > 0)
      facts.push([
        number(everests(totals), 1),
        t.everest(number(totals.ascent)),
      ])
    if (grace) facts.push([date(grace.date), t.grace(grace.records)])
  }

  return (
    <>
      <RiderHero mix={profile}>
        {guess && (
          <p className="verdict">
            {guess.type === profile.type
              ? t.rightGuess(t.types[guess.type])
              : t.wrongGuess(t.types[guess.type], t.types[profile.type])}
          </p>
        )}
        <dl className="figures">
          <div>
            <dt>{t.ftp}</dt>
            <dd>{number(ftp)} W</dd>
          </div>
          <div>
            <dt>{t.ftpPerKg}</dt>
            <dd>{number(ftp / weight, 1)} W/kg</dd>
          </div>
          {rideCount !== undefined && (
            <div>
              <dt>
                {t.rides}, {t.window}
              </dt>
              <dd>{number(rideCount)}</dd>
            </div>
          )}
        </dl>
        <p className="confidence">
          <strong>{t.confidence[profile.confidence]}.</strong>{' '}
          {caveats.join(' ')}
        </p>
        {actions}
      </RiderHero>

      {challenge && <Versus mix={profile} challenge={challenge} />}
      <SharePanel
        mix={profile}
        measured
        cardNote={`${t.ftp} : ${number(ftp / weight, 1)} W/kg`}
        name={name}
        onNameChange={onNameChange}
      />

      <div className="columns">
        <MixSection mix={profile} />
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

      {history && <CurveSection curve={history.curve} weight={weight} />}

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

const MixSection = ({ mix }: { mix: RiderMix }) => {
  const { t } = useT()
  return (
    <section aria-label={mixName(t, mix)}>
      <h2>{t.mixTitle}</h2>
      <Bars
        unit=" %"
        items={TRAITS.map((trait) => ({
          label: t.types[trait],
          value: mix.shares[trait] * 100,
        }))}
      />
    </section>
  )
}

const CurveSection = ({
  curve,
  weight,
}: {
  curve: PowerCurve
  weight: number
}) => {
  const { t, number, date } = useT()
  return (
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
  )
}
