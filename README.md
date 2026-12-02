# Simple Swiss Public Transport UI

Switzerland's big public transport sites sell tickets and much more. trnsprt.ch just looks up connections, departures and trains, with URLs you can share. It's a React app that calls the [Transport API](https://transport.opendata.ch) straight from the browser.

## Development

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Deployment

On push to `main`, CI (`.github/workflows/build.yml`) builds the app and uploads it to the Apache docroot.

## Credits

- Line colors from [vasile/swiss-transit-colors](https://github.com/vasile/swiss-transit-colors); `npm run update-colors` regenerates `src/agency-colors.json`
- Coach pictograms ([SBB FPL](https://digital.sbb.ch/en/foundation/assets/fpl/) `sa-*`) and occupancy icons (`utilization-*`) from [`@sbb-esta/icons`](https://www.npmjs.com/package/@sbb-esta/icons), Apache-2.0
- Train formations from the Train Formation Service of [opentransportdata.swiss](https://opentransportdata.swiss)
