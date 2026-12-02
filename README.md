# Simple Swiss Public Transport UI

## Purpose

Switzerland's important public transport websites do a lot of things, selling tickets and much more. If all you need to do is to look up a connection and have an easy way to share it with somebody you're mostly on your own. trnsprt.ch solves this issue, leveraging the https://transport.opendata.ch API.

The frontend is a React app that calls the Transport API directly from the browser. All API access goes through `src/api/transport.ts`.

## Development

* `npm install`
* `npm run dev` — open http://localhost:5173

## Deployment

CI (`.github/workflows/build.yml`) uploads `dist/` and `.htaccess` to the Apache docroot on push to `main`. Manually: copy the contents of `dist/` plus `.htaccess` into the docroot.

## Line colors

`src/agency-colors.json` is generated from https://github.com/vasile/swiss-transit-colors — run `npm run update-colors` to refresh it.

## Icons

The coach pictograms on the trip pages (`/t/...`) are the official SBB FPL timetable attribute icons (`sa-*`, https://digital.sbb.ch/en/foundation/assets/fpl/) and the occupancy icons are SBB's `utilization-*` icons, both used through the [`@sbb-esta/icons`](https://www.npmjs.com/package/@sbb-esta/icons) npm package (Apache-2.0). Train formation data on those pages comes from the Train Formation Service of https://opentransportdata.swiss and is credited on the page itself.
