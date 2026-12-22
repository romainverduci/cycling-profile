# Cycling profile

Tells cyclists what kind of rider they are (climber, puncheur, rouleur,
sprinter) from the power data in their ride files.

Drop `.fit` files or a Strava export archive on the page. Everything runs in the
browser: no file is uploaded or stored.

```bash
npm install
npm run dev
```

Other scripts: `npm test`, `npm run lint`, `npm run build`.

- `src/engine`: power curve and rider type. Pure functions, no idea where rides come from.
- `src/import`: reads `.fit` files and Strava archives into rides.
- `src/fun`: Alpe d'Huez time, croissants and the like.
- `src/ui`: the pages.
