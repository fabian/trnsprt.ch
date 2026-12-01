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
