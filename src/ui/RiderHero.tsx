import { ReactNode, useEffect, useRef } from 'react'
import { RiderMix } from '../engine/riderProfile'
import { mixName, useT } from '../i18n'
import { FAMILY, jerseyUrl } from './jersey'

export const RiderHero = ({
  mix,
  children,
}: {
  mix: RiderMix
  children: ReactNode
}) => {
  const { t } = useT()
  return (
    <section className="hero">
      <img src={jerseyUrl(mix)} alt="" />
      <div>
        <p className="you-are">{t.youAre}</p>
        <ScreenTitle>{mixName(t, mix)}</ScreenTitle>
        <p className="lead">
          {t.taglines[mix.type]} {t.family(FAMILY[mix.type])}
        </p>
        {children}
      </div>
    </section>
  )
}

/** Takes the focus when a screen opens, so keyboards and screen readers follow. */
export const ScreenTitle = ({ children }: { children: ReactNode }) => {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  )
}
