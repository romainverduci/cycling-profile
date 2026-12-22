import { useEffect, useState } from 'react'
import { profileWindowStart, selectRides } from './engine/powerCurve'
import { Lang, LangContext, STRINGS } from './i18n'
import { ImportResult } from './import/importRides'
import { RiderMix } from './engine/riderProfile'
import { parseChallenge } from './share/challenge'
import { Quiz } from './ui/Quiz'
import { FilesResult, QuizResult, Social, WattsResult } from './ui/Results'
import { Watts, WattsForm, WattsInput } from './ui/WattsForm'
import { RiderInput } from './ui/RiderForm'
import { Welcome } from './ui/Welcome'

type Screen =
  | { name: 'welcome'; failed?: boolean }
  | { name: 'reading'; done: number; total: number }
  | { name: 'quiz' }
  | { name: 'quiz-result'; guess: RiderMix }
  | { name: 'watts' }
  | { name: 'watts-result'; watts: Watts }
  | { name: 'files-result'; imported: ImportResult }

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
const NO_WATTS: WattsInput = { 5: '', 60: '', 300: '', 1200: '' }

export const App = () => {
  const [lang, setLang] = useState(initialLang)
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme ?? 'dark'
  )
  const [rider, setRider] = useState(NO_RIDER)
  const [watts, setWatts] = useState(NO_WATTS)
  const [guess, setGuess] = useState<RiderMix>()
  const [name, setName] = useState('')
  const [challenge, setChallenge] = useState(() =>
    parseChallenge(location.hash)
  )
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

  useEffect(() => {
    // A challenge link opened while the app is already on screen
    const onHashChange = () => {
      const received = parseChallenge(location.hash)
      if (!received) return
      setChallenge(received)
      setScreen({ name: 'welcome' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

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
        name: 'files-result',
        imported: { rides: selectRides(rides, now), skipped },
      })
    } catch {
      setScreen({ name: 'welcome', failed: true })
    }
  }

  const isDark = theme === 'dark'
  const social: Social = { guess, challenge, name, onNameChange: setName }
  return (
    <LangContext value={lang}>
      <header>
        {screen.name !== 'welcome' && (
          <button
            className="home"
            onClick={() => setScreen({ name: 'welcome' })}
          >
            {t.home}
          </button>
        )}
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
          challenge={challenge}
          onQuiz={() => setScreen({ name: 'quiz' })}
          onWatts={() => setScreen({ name: 'watts' })}
          onFiles={readFiles}
          error={screen.failed ? t.importFailed : undefined}
        />
      )}
      {screen.name === 'quiz' && (
        <Quiz
          onDone={(result) => {
            setGuess(result)
            setScreen({ name: 'quiz-result', guess: result })
          }}
        />
      )}
      {screen.name === 'quiz-result' && (
        <QuizResult
          mix={screen.guess}
          social={social}
          onVerify={() => setScreen({ name: 'watts' })}
          onRedo={() => setScreen({ name: 'quiz' })}
        />
      )}
      {screen.name === 'watts' && (
        <WattsForm
          rider={rider}
          onRiderChange={setRider}
          watts={watts}
          onWattsChange={setWatts}
          onDone={(values) =>
            setScreen({ name: 'watts-result', watts: values })
          }
        />
      )}
      {screen.name === 'watts-result' && (
        <WattsResult
          watts={screen.watts}
          rider={rider}
          social={social}
          onEdit={() => setScreen({ name: 'watts' })}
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
      {screen.name === 'files-result' && (
        <FilesResult
          imported={screen.imported}
          rider={rider}
          onRiderChange={setRider}
          social={social}
        />
      )}
    </LangContext>
  )
}
