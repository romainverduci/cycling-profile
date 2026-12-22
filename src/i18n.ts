import { createContext, useContext } from 'react'
import {
  Ability,
  Confidence,
  RiderMix,
  RiderType,
  Trait,
} from './engine/riderProfile'
import { SkipReason } from './import/parseFit'

export type Lang = 'fr' | 'en'

const typesFr: Record<RiderType, string> = {
  sprinter: 'Sprinteur',
  puncheur: 'Puncheur',
  climber: 'Grimpeur',
  rouleur: 'Rouleur',
  'all-rounder': 'Polyvalent',
}

export interface Question {
  ask: string
  answers: Record<Trait, string>
}

const fr = {
  title: 'Quel cycliste es-tu\u00a0?',
  intro:
    'Grimpeur, puncheur, rouleur ou sprinteur\u00a0? Cinq questions, et on te remet ton maillot.',
  startQuiz: 'Faire le quiz',
  haveWatts: 'J’ai mes watts',
  haveFiles: 'J’ai mes fichiers de sortie (.fit ou archive Strava)',
  home: 'Accueil',
  challengedBy: (name: string, type: string) =>
    `${name || 'Quelqu’un'} est ${type.toLowerCase()}. Et toi\u00a0?`,
  challengeSource: (measured: boolean): string =>
    measured ? 'Mesuré avec ses watts.' : 'D’après le quiz.',
  quiz: {
    progress: (n: number, total: number) => `Question ${n} sur ${total}`,
    back: 'Question précédente',
    questions: [
      {
        ask: 'Une bosse de deux minutes se présente.',
        answers: {
          puncheur: 'J’attaque au pied, je réfléchis en haut.',
          climber: 'Dommage qu’elle ne dure pas une heure.',
          sprinter: 'Je m’accroche. Après, ça redescend.',
          rouleur: 'Je reste assis, je garde mon allure.',
        },
      },
      {
        ask: 'Ta sortie idéale\u00a0?',
        answers: {
          rouleur: '100 km de plat, vent de face, à bloc.',
          sprinter: 'Avec les copains, un sprint à chaque panneau.',
          climber: 'Trois cols et un sandwich.',
          puncheur: 'Que des côtes courtes, pas un mètre de plat.',
        },
      },
      {
        ask: 'Ton pire cauchemar\u00a0?',
        answers: {
          sprinter: 'Un col de 15 km.',
          rouleur: 'Un groupe qui relance à chaque virage.',
          puncheur: 'Deux heures à la même allure.',
          climber: 'Du vent de face sur du plat.',
        },
      },
      {
        ask: 'Ce que tes potes disent de toi.',
        answers: {
          climber: '«\u00a0Tu nous attends en haut\u00a0?\u00a0»',
          puncheur: '«\u00a0Mais pourquoi tu attaques encore\u00a0?\u00a0»',
          rouleur: '«\u00a0Merci pour l’abri.\u00a0»',
          sprinter: '«\u00a0Ah, tu étais là\u00a0?\u00a0»',
        },
      },
      {
        ask: 'Dernier kilomètre, vous êtes quatre.',
        answers: {
          rouleur: 'J’accélère petit à petit. Personne ne passe.',
          climber: 'J’aurais dû les lâcher dans le col.',
          sprinter: 'J’attends les 200 derniers mètres.',
          puncheur: 'Je pars dans la dernière bosse, avant eux.',
        },
      },
    ] satisfies Question[],
  },
  guess:
    'Pronostic, d’après tes réponses. Tes watts sont peut-être d’un autre avis.',
  verify: 'Vérifier avec mes watts',
  redoQuiz: 'Refaire le quiz',
  wattsTitle: 'Tes quatre records',
  wattsIntro:
    'Ta meilleure puissance moyenne, en watts, sur les 12 derniers mois si possible.',
  wattsWhereTitle: 'Où trouver ces chiffres\u00a0?',
  wattsWhere: [
    'Garmin Connect\u00a0: Menu, Statistiques de performance, Courbe de puissance.',
    'Strava\u00a0: ta courbe de puissance, si tu es abonné.',
    'Sans courbe toute prête, importe tes fichiers\u00a0: on trouve les chiffres pour toi.',
    'Il faut un capteur de puissance ou un home trainer connecté.',
  ],
  wattsRange: 'Indique les quatre puissances, entre 50 et 2600\u00a0W.',
  wattsOrder:
    'Plus l’effort est long, plus la puissance doit baisser. Vérifie tes chiffres.',
  seeProfile: 'Voir mon profil',
  editWatts: 'Modifier mes watts',
  rightGuess: (type: string) =>
    `Tu te voyais ${type.toLowerCase()}, et tes jambes confirment.`,
  wrongGuess: (guess: string, type: string) =>
    `Tu te voyais ${guess.toLowerCase()}. Tes jambes disent ${type.toLowerCase()}.`,
  you: 'Toi',
  friend: 'Ton adversaire',
  versus: (name: string) => (name ? `Toi et ${name}` : 'Toi et ton adversaire'),
  alike: (percent: number) =>
    percent >= 75
      ? `Ressemblance\u00a0: ${percent}\u00a0%. Vous allez attaquer au même endroit.`
      : percent >= 40
        ? `Ressemblance\u00a0: ${percent}\u00a0%. De quoi vous relayer, et vous chamailler.`
        : `Ressemblance\u00a0: ${percent}\u00a0%. L’un de vous va toujours attendre l’autre.`,
  shareTitle: 'Défie tes potes',
  shareNote:
    'Le lien contient ton prénom et ton mélange, rien d’autre. Ni ton poids, ni tes watts.',
  name: 'Ton prénom (facultatif)',
  share: 'Partager mon défi',
  shareText: (type: string) => `Je suis ${type.toLowerCase()}. Et toi\u00a0?`,
  copied: 'Lien copié. Colle-le dans ta conversation de groupe.',
  copyFailed: 'Copie ce lien\u00a0:',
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
    'Climber, puncheur, rouleur or sprinter? Five questions, and you get your jersey.',
  startQuiz: 'Take the quiz',
  haveWatts: 'I have my watts',
  haveFiles: 'I have my ride files (.fit or Strava archive)',
  home: 'Home',
  challengedBy: (name, type) =>
    `${name || 'Someone'} is a ${type.toLowerCase()}. What about you?`,
  challengeSource: (measured) =>
    measured ? 'Measured with their watts.' : 'According to the quiz.',
  quiz: {
    progress: (n, total) => `Question ${n} of ${total}`,
    back: 'Previous question',
    questions: [
      {
        ask: 'A two-minute hill comes up.',
        answers: {
          puncheur: 'I attack at the bottom and think at the top.',
          climber: 'Shame it doesn’t last an hour.',
          sprinter: 'I hang on. It goes down afterwards.',
          rouleur: 'I stay seated and keep my pace.',
        },
      },
      {
        ask: 'Your ideal ride?',
        answers: {
          rouleur: '100 flat kilometres, headwind, full gas.',
          sprinter: 'With friends, a sprint for every town sign.',
          climber: 'Three mountain passes and a sandwich.',
          puncheur: 'Short climbs only, not a metre of flat.',
        },
      },
      {
        ask: 'Your worst nightmare?',
        answers: {
          sprinter: 'A 15 km climb.',
          rouleur: 'A group that surges out of every corner.',
          puncheur: 'Two hours at the same pace.',
          climber: 'A headwind on a flat road.',
        },
      },
      {
        ask: 'What your friends say about you.',
        answers: {
          climber: '“Will you wait for us at the top?”',
          puncheur: '“Why are you attacking again?”',
          rouleur: '“Thanks for the shelter.”',
          sprinter: '“Oh, you were here?”',
        },
      },
      {
        ask: 'Last kilometre, four of you left.',
        answers: {
          rouleur: 'I wind it up slowly. Nobody comes past.',
          climber: 'I should have dropped them on the climb.',
          sprinter: 'I wait for the last 200 metres.',
          puncheur: 'I go on the last little hill, before they do.',
        },
      },
    ],
  },
  guess: 'A guess, based on your answers. Your watts may disagree.',
  verify: 'Check with my watts',
  redoQuiz: 'Retake the quiz',
  wattsTitle: 'Your four records',
  wattsIntro:
    'Your best average power, in watts, over the last 12 months if you can.',
  wattsWhereTitle: 'Where do I find these numbers?',
  wattsWhere: [
    'Garmin Connect: Menu, Performance Stats, Power Curve.',
    'Strava: your power curve, if you are a subscriber.',
    'No ready-made curve? Import your files and we find the numbers for you.',
    'You need a power meter or a smart trainer.',
  ],
  wattsRange: 'Enter all four powers, between 50 and 2600 W.',
  wattsOrder:
    'The longer the effort, the lower the power should be. Check your numbers.',
  seeProfile: 'See my profile',
  editWatts: 'Edit my watts',
  rightGuess: (type) =>
    `You saw yourself as a ${type.toLowerCase()}, and your legs agree.`,
  wrongGuess: (guess, type) =>
    `You saw yourself as a ${guess.toLowerCase()}. Your legs say ${type.toLowerCase()}.`,
  you: 'You',
  friend: 'Your rival',
  versus: (name) => `You and ${name || 'your rival'}`,
  alike: (percent) =>
    percent >= 75
      ? `Likeness: ${percent}%. You will attack in the same spot.`
      : percent >= 40
        ? `Likeness: ${percent}%. Enough to share the work, and to bicker.`
        : `Likeness: ${percent}%. One of you will always be waiting.`,
  shareTitle: 'Challenge your friends',
  shareNote:
    'The link holds your first name and your mix, nothing else. Not your weight, not your watts.',
  name: 'Your first name (optional)',
  share: 'Share my challenge',
  shareText: (type) => `I am a ${type.toLowerCase()}. What about you?`,
  copied: 'Link copied. Paste it in your group chat.',
  copyFailed: 'Copy this link:',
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
  howTitle: 'Where do I find my files?',
  how: [
    'Strava archive: in your Strava account settings, request a download of your data. You get a .zip file by email. Drop it as is.',
    'Garmin, Wahoo, Coros and other head units: export your rides as .fit files.',
    'You need a power meter. Without one, watts are estimated and the profile would be worthless.',
  ],
  reading: (done, total) => `Reading rides: ${done} of ${total}`,
  opening: 'Opening files…',
  importFailed: 'The files could not be read. Reload the page and try again.',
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

/** "Puncheur-grimpeur" */
export const mixName = (t: Strings, { type, secondaryType }: RiderMix) =>
  secondaryType
    ? `${t.types[type]}-${t.types[secondaryType].toLowerCase()}`
    : t.types[type]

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
