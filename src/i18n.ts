import { createContext, useContext } from 'react'
import { Ability, Confidence, RiderType } from './engine/riderProfile'
import { SkipReason } from './import/parseFit'

export type Lang = 'fr' | 'en'

const typesFr: Record<RiderType, string> = {
  sprinter: 'Sprinteur',
  puncheur: 'Puncheur',
  climber: 'Grimpeur',
  rouleur: 'Rouleur',
  'all-rounder': 'Polyvalent',
}

const fr = {
  title: 'Quel cycliste es-tu\u00a0?',
  intro:
    'Tes fichiers de sortie contiennent la réponse. Dépose-les ici\u00a0: on calcule ta courbe de puissance et on te dit si tu es grimpeur, puncheur, rouleur ou sprinteur.',
  privacy:
    'Tout est calculé dans ton navigateur. Tes fichiers ne sont ni envoyés, ni conservés.',
  weight: 'Ton poids (kg)',
  scale: 'Barème',
  men: 'Hommes',
  women: 'Femmes',
  weightMissing:
    'Indique ton poids, entre 30 et 200\u00a0kg, pour voir ton profil.',
  drop: 'Dépose tes fichiers ici',
  dropFormats: 'Fichiers .fit ou archive Strava .zip',
  browse: 'Choisir des fichiers',
  demo: 'Voir un exemple',
  howTitle: 'Où trouver mes fichiers\u00a0?',
  how: [
    'Archive Strava\u00a0: dans les réglages de ton compte Strava, demande le téléchargement de tes données. Tu reçois un fichier .zip par e-mail. Dépose-le tel quel.',
    'Garmin, Wahoo, Coros et autres compteurs\u00a0: exporte tes sorties au format .fit.',
    'Il faut un capteur de puissance. Sans lui, les watts sont estimés et le profil ne vaudrait rien.',
  ],
  reading: (done: number, total: number) =>
    `Lecture des sorties\u00a0: ${done} sur ${total}`,
  opening: 'Ouverture des fichiers…',
  importFailed:
    'La lecture des fichiers a échoué. Recharge la page et réessaie.',
  demoBanner: 'Exemple avec un cycliste fictif.',
  restart: 'Analyser mes fichiers',
  restartAgain: 'Analyser d’autres fichiers',
  youAre: 'Tu es',
  types: typesFr,
  taglines: {
    sprinter:
      'Les 200 derniers mètres t’appartiennent. Les 200 kilomètres d’avant, un peu moins.',
    puncheur: 'Une bosse courte, un virage, et tu n’es plus là.',
    climber: 'Quand la route s’élève, les autres arrêtent de parler.',
    rouleur:
      'Du vent, du plat, une longue ligne droite\u00a0: ton terrain de jeu.',
    'all-rounder': 'Aucun point faible. Et donc aucune excuse.',
  } satisfies Record<RiderType, string>,
  family: (name: string) => `Dans la même famille\u00a0: ${name}.`,
  confidence: {
    high: 'Profil fiable',
    medium: 'Profil à confirmer',
    low: 'Profil incertain',
  } satisfies Record<Confidence, string>,
  closeCall: 'Tes deux premiers types sont au coude-à-coude.',
  fewRides: (n: number) =>
    `Calculé sur ${n} ${n > 1 ? 'sorties' : 'sortie'} seulement.`,
  untested: (abilities: string) =>
    `Aucun effort à fond repéré ici\u00a0: ${abilities}. Ton niveau y est sans doute sous-estimé.`,
  ftp: 'FTP estimée',
  ftpPerKg: 'FTP par kilo',
  rides: 'Sorties analysées',
  window: '12 derniers mois',
  mixTitle: 'Ton mélange',
  levelsTitle: 'Tes qualités',
  levelsNote: '0 = débutant, 100 = niveau mondial, à poids égal.',
  abilities: {
    sprint: 'Sprint (5\u00a0s)',
    anaerobic: 'Effort court (1 min)',
    vo2max: 'PMA (5 min)',
    threshold: 'Seuil (FTP)',
  } satisfies Record<Ability, string>,
  curveTitle: 'Ta courbe de puissance',
  curveNote: 'Ta meilleure puissance moyenne pour chaque durée.',
  curveLabel:
    'Courbe de puissance. Flèches gauche et droite pour parcourir les durées.',
  tableTitle: 'Voir les chiffres',
  duration: 'Durée',
  power: 'Puissance',
  perKg: 'Par kilo',
  day: 'Jour',
  funTitle: 'Pour la pause café',
  alpe: 'pour monter l’Alpe d’Huez à ta FTP, sans vent. Calcul théorique.',
  everest: (metres: string) =>
    `fois l’Everest, avec ${metres}\u00a0m de dénivelé.`,
  toaster: (watts: string) =>
    `grille-pain alimentés par ton sprint de 5\u00a0s à ${watts}\u00a0W.`,
  croissant: 'croissants brûlés sur ces sorties, environ.',
  grace: (records: number) =>
    `Ton jour de grâce\u00a0: ${records} records dans la même sortie.`,
  download: 'Télécharger ma carte',
  downloadFailed: 'L’image n’a pas pu être créée sur ce navigateur.',
  noProfileTitle: 'Pas encore de profil',
  noRides:
    'Aucune sortie vélo avec capteur de puissance sur les 12 derniers mois dans ces fichiers.',
  tooShort:
    'Il faut au moins une sortie de 20 minutes avec capteur de puissance.',
  skippedTitle: (n: number) =>
    n > 1 ? `${n} fichiers ignorés` : '1 fichier ignoré',
  skipped: {
    'unsupported-format': 'Format .gpx, .tcx ou autre, pas encore lu',
    unreadable: 'Fichier illisible',
    'not-a-ride': 'Autre sport que le vélo',
    'no-power-meter': 'Sans capteur de puissance',
    'too-old': 'Plus de 12 mois',
    duplicate: 'Sortie en double',
  } satisfies Record<SkipReason, string>,
  toLight: 'Thème clair',
  toDark: 'Thème sombre',
  otherLang: 'English',
}

type Strings = typeof fr

const en: Strings = {
  title: 'What kind of cyclist are you?',
  intro:
    'Your ride files hold the answer. Drop them here: we compute your power curve and tell you whether you are a climber, a puncheur, a rouleur or a sprinter.',
  privacy:
    'Everything is computed in your browser. Your files are never sent or stored.',
  weight: 'Your weight (kg)',
  scale: 'Reference',
  men: 'Men',
  women: 'Women',
  weightMissing: 'Enter your weight, 30 to 200 kg, to see your profile.',
  drop: 'Drop your files here',
  dropFormats: '.fit files or Strava .zip archive',
  browse: 'Choose files',
  demo: 'See an example',
  howTitle: 'Where do I find my files?',
  how: [
    'Strava archive: in your Strava account settings, request a download of your data. You get a .zip file by email. Drop it as is.',
    'Garmin, Wahoo, Coros and other head units: export your rides as .fit files.',
    'You need a power meter. Without one, watts are estimated and the profile would be worthless.',
  ],
  reading: (done, total) => `Reading rides: ${done} of ${total}`,
  opening: 'Opening files…',
  importFailed: 'The files could not be read. Reload the page and try again.',
  demoBanner: 'Example with a made-up rider.',
  restart: 'Analyse my files',
  restartAgain: 'Analyse other files',
  youAre: 'Your type',
  types: {
    sprinter: 'Sprinter',
    puncheur: 'Puncheur',
    climber: 'Climber',
    rouleur: 'Rouleur',
    'all-rounder': 'All-rounder',
  },
  taglines: {
    sprinter:
      'The last 200 metres are yours. The 200 kilometres before, less so.',
    puncheur: 'One short hill, one corner, and you are gone.',
    climber: 'When the road goes up, the others stop talking.',
    rouleur: 'Wind, flat roads, one long straight line: your playground.',
    'all-rounder': 'No weakness. So no excuse either.',
  },
  family: (name) => `Same family: ${name}.`,
  confidence: {
    high: 'Reliable profile',
    medium: 'Profile to confirm',
    low: 'Uncertain profile',
  },
  closeCall: 'Your top two types are neck and neck.',
  fewRides: (n) => `Based on only ${n} ${n > 1 ? 'rides' : 'ride'}.`,
  untested: (abilities) =>
    `No all-out effort found for: ${abilities}. Your level there is probably underestimated.`,
  ftp: 'Estimated FTP',
  ftpPerKg: 'FTP per kilo',
  rides: 'Rides analysed',
  window: 'last 12 months',
  mixTitle: 'Your mix',
  levelsTitle: 'Your strengths',
  levelsNote: '0 = beginner, 100 = world class, at equal weight.',
  abilities: {
    sprint: 'Sprint (5 s)',
    anaerobic: 'Short effort (1 min)',
    vo2max: 'VO2max (5 min)',
    threshold: 'Threshold (FTP)',
  },
  curveTitle: 'Your power curve',
  curveNote: 'Your best average power for each duration.',
  curveLabel: 'Power curve. Left and right arrows move through the durations.',
  tableTitle: 'See the numbers',
  duration: 'Duration',
  power: 'Power',
  perKg: 'Per kilo',
  day: 'Day',
  funTitle: 'For the coffee stop',
  alpe: 'to climb Alpe d’Huez at your FTP, without wind. In theory.',
  everest: (metres) => `times up Everest, with ${metres} m of climbing.`,
  toaster: (watts) => `toasters powered by your 5 s sprint at ${watts} W.`,
  croissant: 'croissants burned on these rides, roughly.',
  grace: (records) => `Your day of grace: ${records} records in one ride.`,
  download: 'Download my card',
  downloadFailed: 'This browser could not create the image.',
  noProfileTitle: 'No profile yet',
  noRides:
    'These files hold no bike ride with a power meter in the last 12 months.',
  tooShort: 'You need at least one 20-minute ride with a power meter.',
  skippedTitle: (n) => (n > 1 ? `${n} files left out` : '1 file left out'),
  skipped: {
    'unsupported-format': '.gpx, .tcx or other format, not read yet',
    unreadable: 'Unreadable file',
    'not-a-ride': 'Not cycling',
    'no-power-meter': 'No power meter',
    'too-old': 'Older than 12 months',
    duplicate: 'Duplicate ride',
  },
  toLight: 'Light theme',
  toDark: 'Dark theme',
  otherLang: 'Français',
}

export const STRINGS: Record<Lang, Strings> = { fr, en }

export const LangContext = createContext<Lang>('fr')

export const useT = () => {
  const lang = useContext(LangContext)
  return {
    lang,
    t: STRINGS[lang],
    number: (value: number, digits = 0) =>
      value.toLocaleString(lang, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    date: (value: Date) =>
      value.toLocaleDateString(lang, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
  }
}

export const formatDuration = (seconds: number): string =>
  seconds < 60
    ? `${seconds} s`
    : seconds < 3600
      ? `${seconds / 60} min`
      : `${seconds / 3600} h`

/** 3725 -> 1 h 02 min */
export const formatClimbTime = (seconds: number): string => {
  const minutes = Math.round(seconds / 60)
  return minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
}
