# Cycling profile

Tells cyclists what kind of rider they are (climber, puncheur, rouleur,
sprinter) from the power data in their ride files.

Three ways in, from quickest to most precise: a five-question quiz, four power
records typed by hand, or ride files (`.fit` or Strava export archive).

Results can be shared as a challenge link. Everything runs in the browser: the
link itself carries the result, and no file is uploaded or stored.

```bash
npm install
npm run dev
```

Other scripts: `npm test`, `npm run lint`, `npm run build`.

- `src/engine`: power curve and rider type. Pure functions, no idea where rides come from.
- `src/import`: reads `.fit` files and Strava archives into rides.
- `src/quiz`: guesses a rider type from five answers.
- `src/share`: challenge links and comparison.
- `src/fun`: Alpe d'Huez time, croissants and the like.
- `src/ui`: the pages.
