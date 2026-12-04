# trnsprt.ch

React + TypeScript SPA (Vite 8, React 19, React Router 7) that calls
https://transport.opendata.ch/v1 directly from the browser. No backend, no
build-time secrets. The API currently sends `Access-Control-Allow-Origin: *`
and needs no key.

## Commands

- `npm run dev` — dev server on http://localhost:5173 (SPA fallback included)
- `npm run build` — `tsc --noEmit` + production build to `dist/`
- `npm run preview` — serve `dist/` on http://localhost:4173 with SPA fallback, like the production `.htaccess`
- `npm run update-colors` — regenerate `src/agency-colors.json` from vasile/swiss-transit-colors

## Layout

- `src/api/transport.ts` — the only module that makes API requests
- `src/agencyColors.ts` + `src/agency-colors.json` — line colors (generated, do not hand-edit)
- `src/pages/` — routes: connections (`/`, `/to/.../from/.../at/...`), stationboard (`/s`), trip with its train formation (`/t/:id?date=`)
- `src/lib/format.ts` — API date/duration formatting, always in Europe/Zurich wall time
- `.htaccess` — deployed into the Apache docroot next to `dist/`; provides the SPA fallback for the pretty URLs
- `.github/workflows/build.yml` — CI entry point
- `.idea/` — tracked on purpose; its own `.gitignore` keeps machine-local state out

## Deployment

Work directly on `main`: commit there, no feature branches.

On push to `main` on the `origin` remote, CI
runs `npm ci` + `npm run build`, then uploads `.htaccess` and `dist/` via
rsync/SSH (`SSH_PRIVATE_KEY` secret, host farnsworth.ch) into the Apache
docroot `/home/farnswor/public_html/trnsprt.ch`. PRs build but do not deploy;
deploys are serialized via a concurrency group. Before pushing, check the
production build with `npm run preview`.

## Testing

No test framework yet. Verify changes in the browser against `npm run dev` or
`npm run preview`, and diff behavior against the live https://trnsprt.ch
(same URLs, desktop + mobile viewport) before deploying.

## If the Transport API ever requires an API key

A key cannot be kept secret in a browser app, so insert a thin same-origin
proxy that injects it:

```
// If a key ever becomes mandatory, point VITE_API_BASE at a small same-origin
// proxy (e.g. /api) that injects the secret — nothing else in the app changes.
```

Concretely: serve `/api/*` from the hoster (Apache rewrite to a small script,
or a Worker) forwarding to `https://transport.opendata.ch/v1/*` with the key
added server-side; keep the key in `/keys/` (gitignored) or a server env var.
Build with `VITE_API_BASE=/api`. `VITE_API_BASE` in `src/api/transport.ts` is
the only seam — there is deliberately no client-side key handling, since a key
in a browser bundle is not secret.

## Conventions

- TypeScript strict; build target `es2020` — browser support is set by the build target, not by TypeScript. Keep `es2020` deliberately: higher targets save almost no bytes but drop older mobile browsers
- No SSR by design: connection URLs are shared and render client-side
- New routes must keep working through the SPA fallback (`.htaccess` / `vite preview`)
- Icons are SBB's own from `@sbb-esta/icons`, imported with `?url`
- No explanatory code comments: code should speak for itself; put the reasoning in the commit message
- Never commit secrets
