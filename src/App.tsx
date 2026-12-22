import { useEffect, useState } from 'react'
import { DEMO_RIDER, demoRides } from './demo'
import { profileWindowStart, selectRides } from './engine/powerCurve'
import { Lang, LangContext, STRINGS } from './i18n'
import { ImportResult } from './import/importRides'
import { Result } from './ui/Result'
import { RiderInput } from './ui/RiderForm'
import { Welcome } from './ui/Welcome'

type Screen =
  | { name: 'welcome'; failed?: boolean }
  | { name: 'reading'; done: number; total: number }
  | { name: 'result'; imported: ImportResult; isDemo: boolean }

/** Storage can be blocked: preferences are then simply not remembered. */
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* not remembered */
  }
}

const initialLang = (): Lang => {
  let saved: string | null = null
  try {
    saved = localStorage.getItem('lang')
  } catch {
    /* use the browser language */
  }
  return (saved ?? navigator.language).startsWith('fr') ? 'fr' : 'en'
}

const NO_RIDER: RiderInput = { weight: '', sex: 'M' }

export const App = () => {
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme ?? 'dark'
  )
  const [rider, setRider] = useState(NO_RIDER)
  const [demoRider, setDemoRider] = useState(NO_RIDER)
  const [screen, setScreen] = useState<Screen>({ name: 'welcome' })
  const t = STRINGS[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.title
  }, [lang, t])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen.name])

  const readFiles = async (files: File[]) => {
    if (!files.length) return
    setScreen({ name: 'reading', done: 0, total: 0 })
    try {
      const now = new Date()
      const { importRides } = await import('./import/importRides')
      const { rides, skipped } = await importRides(
        files,
        profileWindowStart(now),
        (done, total) => setScreen({ name: 'reading', done, total })
      )
      setScreen({
        name: 'result',
        imported: { rides: selectRides(rides, now), skipped },
        isDemo: false,
      })
    } catch {
      setScreen({ name: 'welcome', failed: true })
    }
  }

  const showDemo = () => {
    setDemoRider({ weight: String(DEMO_RIDER.weight), sex: DEMO_RIDER.sex })
    setScreen({
      name: 'result',
      imported: { rides: demoRides(new Date()), skipped: {} },
      isDemo: true,
    })
  }

  const isDark = theme === 'dark'
  const isDemo = screen.name === 'result' && screen.isDemo
  return (
    <LangContext value={lang}>
      <header>
        <button
          onClick={() => {
            const next = lang === 'fr' ? 'en' : 'fr'
            setLang(next)
            remember('lang', next)
          }}
        >
          {t.otherLang}
        </button>
        <button
          onClick={() => {
            const next = isDark ? 'light' : 'dark'
            setTheme(next)
            remember('theme', next)
          }}
        >
          {isDark ? t.toLight : t.toDark}
        </button>
      </header>
      {screen.name === 'welcome' && (
        <Welcome
          rider={rider}
          onRiderChange={setRider}
          onFiles={readFiles}
          onDemo={showDemo}
          error={screen.failed ? t.importFailed : undefined}
        />
      )}
      {screen.name === 'reading' && (
        <main className="reading">
          <p role="status">
            {screen.total ? t.reading(screen.done, screen.total) : t.opening}
          </p>
          <progress
            max={screen.total || 1}
            value={screen.total ? screen.done : undefined}
          />
        </main>
      )}
      {screen.name === 'result' && (
        <Result
          imported={screen.imported}
          rider={isDemo ? demoRider : rider}
          onRiderChange={isDemo ? setDemoRider : setRider}
          onRestart={() => setScreen({ name: 'welcome' })}
          isDemo={isDemo}
        />
      )}
    </LangContext>
  )
}
