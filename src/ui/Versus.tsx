import { RiderMix, TRAITS } from '../engine/riderProfile'
import { mixName, useT } from '../i18n'
import { Challenge, similarity } from '../share/challenge'
import { jerseyUrl } from './jersey'

/** The visitor's mix next to the one of the friend who sent the link */
export const Versus = ({
  mix,
  challenge,
}: {
  mix: RiderMix
  challenge: Challenge
}) => {
  const { t, number } = useT()
  const sides = [
    { who: t.you, mix },
    { who: challenge.name || t.friend, mix: challenge.mix },
  ]
  return (
    <section>
      <h2>{t.versus(challenge.name)}</h2>
      <p>{t.alike(Math.round(similarity(mix, challenge.mix) * 100))}</p>
      <table className="versus">
        <thead>
          <tr>
            <td />
            {sides.map((side) => (
              <th key={side.who} scope="col">
                <img src={jerseyUrl(side.mix)} alt="" />
                <span>{side.who}</span>
                <strong>{mixName(t, side.mix)}</strong>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TRAITS.map((trait) => {
            const best = Math.max(...sides.map((s) => s.mix.shares[trait]))
            return (
              <tr key={trait}>
                <th scope="row">{t.types[trait]}</th>
                {sides.map((side) => (
                  <td
                    key={side.who}
                    className={
                      best > 0 && side.mix.shares[trait] === best
                        ? 'best'
                        : undefined
                    }
                  >
                    {number(side.mix.shares[trait] * 100)} %
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
