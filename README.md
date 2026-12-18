<p align="center">
  <img src="docs/brand/memora-icon.jpg" alt="Memora icon" width="112" height="112" />
</p>

<h1 align="center">Memora</h1>

<p align="center">
  <strong>Remember more. Review less.</strong><br />
  Spaced-repetition flashcards without the noise.
</p>

<p align="center">
  <a href="https://memora-web-beryl.vercel.app">Live app</a>
  ·
  <a href="https://api-production-15760c45.up.railway.app/docs">API docs</a>
  ·
  <a href="https://github.com/jfachard/Memora/actions/workflows/test.yml">CI</a>
</p>

---

Memora is a calm flashcard app built around **SM-2 spaced repetition**: you build decks, review what’s due, grade yourself honestly, and the schedule adapts. No gamification spam, no cluttered chrome — just cards, a streak that respects your timezone, and stats when you want them.

**What you get today**

- Decks & cards with rich text, KaTeX math, and images
- Daily review sessions (Again / Hard / Good / Easy)
- Dashboard with due counts + focus deck
- Streak & heatmap stats
- Web (PWA) + Expo mobile, one FastAPI backend

| | |
| --- | --- |
| **Web** | [memora-web-beryl.vercel.app](https://memora-web-beryl.vercel.app) |
| **API** | [api-production-15760c45.up.railway.app](https://api-production-15760c45.up.railway.app) |

## Monorepo

| Path | Stack | Role |
| --- | --- | --- |
| `app/api` | FastAPI + MongoDB | Auth, decks, cards, SM-2 review, stats, uploads |
| `app/web` | Next.js 16 | Product UI (+ PWA) |
| `app/mobile` | Expo 58 | Mobile client (Expo Router) |
| `packages/shared` | TypeScript | Shared types, API paths, `createApiClient` |

```
Memora/
├── app/
│   ├── api/          # FastAPI (+ Dockerfile / railway.toml)
│   ├── web/          # Next.js (+ vercel.json)
│   └── mobile/       # Expo
├── packages/
│   └── shared/       # @memora/shared
├── docs/brand/       # Logo & icon for docs
├── package.json      # npm workspaces + turbo
└── turbo.json
```

## Prerequisites

- Node.js 22+ (fnm/nvm ok)
- Python 3.11+
- MongoDB (local or Atlas)
- Optional: Cloudinary + Supabase for image/PDF uploads

## Quick start

```bash
# JS workspaces (web + mobile + shared)
npm install

# API
cd app/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill Mongo + JWT (+ uploads if needed)
```

### API

```bash
cd app/api
source .venv/bin/activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

- Health: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

Useful env (see `app/api/.env.example`):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URL` / `MONGODB_DB` | Database |
| `JWT_SECRET` | Token signing |
| `CORS_ORIGINS` | Web + Expo origins |
| `AUTH_EXPOSE_RESET_TOKEN` | Include reset token in forgot-password response (local/dev) |
| `APP_PUBLIC_URL` | Base URL baked into reset links |
| `CLOUDINARY_URL` / `SUPABASE_*` | Media uploads |

Password reset without SMTP: the API **logs** the reset URL. Set `AUTH_EXPOSE_RESET_TOKEN=true` for local testing.

### Web

```bash
# from repo root
npm install
cd app/web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

By default the web app calls `/backend/*`, rewritten by Next to `API_ORIGIN` (default `http://127.0.0.1:8000`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_ORIGIN` | `http://127.0.0.1:8000` | Upstream API for rewrites |
| `NEXT_PUBLIC_API_URL` | `/backend` | Browser API base |
| `NEXT_PUBLIC_SITE_URL` | — | Canonical URL for SEO |

### Mobile

```bash
cd app/mobile
npm start
```

Set `EXPO_PUBLIC_API_URL` to your machine LAN IP / tunnel / prod API. CORS must allow the Expo origin.

### Shared package

`@memora/shared` exports:

- Domain types (`Deck`, `ReviewCard`, `DashboardResponse`, …)
- `API_PATHS` + pagination helpers
- `ApiError` / `parseApiError`
- `createApiClient({ baseUrl, tokenStore })` for web & mobile

Web already consumes it (`transpilePackages: ["@memora/shared"]`).

## Tests

```bash
# from repo root — shared + web (Vitest) + API (pytest)
npm test
```

CI runs the same suites on every push/PR via [`.github/workflows/test.yml`](.github/workflows/test.yml).

## Production

### API — Railway

Artifacts live in [`app/api`](app/api): `Dockerfile`, `railway.toml`.

1. MongoDB: Railway plugin (`MongoDB` service + `MONGODB_URL=${{MongoDB.MONGO_URL}}`) or Atlas (`0.0.0.0/0` / Railway IPs).
2. New Railway project → service from this repo. For Git deploys set **Root Directory** `app/api` and **Dockerfile** `Dockerfile` (or the service will try Railpack on the monorepo root and fail).
3. Set env vars (see `app/api/.env.example`):

| Variable | Notes |
| --- | --- |
| `MONGODB_URL` / `MONGODB_DB` | Atlas connection string + db name |
| `JWT_SECRET` | Strong unique secret |
| `CORS_ORIGINS` | Vercel prod (+ preview) + localhost + Expo origins |
| `APP_PUBLIC_URL` | Public web URL (password-reset links) |
| `CLOUDINARY_URL` / `SUPABASE_*` | Optional uploads |
| `AUTH_EXPOSE_RESET_TOKEN` | `false` in prod |

4. Health: `GET https://<railway-domain>/` → `200` with JSON message. Docs: `/docs`.

Local image smoke:

```bash
cd app/api
docker build -t memora-api .
docker run --rm -p 8000:8000 --env-file .env -e PORT=8000 memora-api
```

### Web — Vercel

[`app/web/vercel.json`](app/web/vercel.json) installs from the monorepo root and builds with turbo (`--filter=web`).

1. Import the GitHub repo in Vercel.
2. **Root Directory**: `app/web`.
3. Env:

| Variable | Value |
| --- | --- |
| `API_ORIGIN` | Railway public API URL (no trailing slash) |
| `NEXT_PUBLIC_API_URL` | `/backend` |
| `NEXT_PUBLIC_SITE_URL` | Vercel production URL |

Browser traffic stays same-origin via `/backend` → rewrite to `API_ORIGIN`. After the first Vercel URL is known, update Railway `CORS_ORIGINS` + `APP_PUBLIC_URL`.

## Scripts

```bash
# root
npm run dev      # turbo: workspace `dev` tasks
npm run build    # turbo: workspace builds
npm test         # turbo: shared + web + api tests
```

## Product surface (current)

- Auth: register / login / refresh / logout / change password / delete account / forgot+reset password
- Decks & cards CRUD (rich text, KaTeX/MathLive, images)
- Review session (SM-2 grades 0–3, Again requeues in-session)
- Dashboard aggregate + stats (streak timezone-aware)
- PDF attach (reference only — not card generation yet)

Roadmap / nice-to-haves live in GitHub issues labeled [`v2`](https://github.com/jfachard/Memora/issues?q=is%3Aissue+is%3Aopen+label%3Av2).

## License

ISC — `jfachard`
