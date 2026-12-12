# Memora

Spaced-repetition flashcards without the noise — decks, daily reviews, rich cards (math / images), and a streak that sticks.

Monorepo:

| Path | Stack | Role |
| --- | --- | --- |
| `app/api` | FastAPI + MongoDB | Auth, decks, cards, SM-2 review, stats, uploads |
| `app/web` | Next.js 16 | Product UI |
| `app/mobile` | Expo 58 | Mobile client (Expo Router) |
| `packages/shared` | TypeScript | Shared types, API paths, `createApiClient` |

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

Expo scaffold only — depends on `@memora/shared` but has no feature UI yet.

```bash
cd app/mobile
npm start
```

Point the future API client at your machine IP / tunnel; CORS already allows `localhost:8081`.

### Shared package

`@memora/shared` exports:

- Domain types (`Deck`, `ReviewCard`, `DashboardResponse`, …)
- `API_PATHS` + pagination helpers
- `ApiError` / `parseApiError`
- `createApiClient({ baseUrl, tokenStore })` for web & mobile

Web already consumes it (`transpilePackages: ["@memora/shared"]`).

## Scripts

```bash
# root
npm run dev      # turbo: workspace `dev` tasks
npm run build    # turbo: workspace builds

# API tests
cd app/api && source .venv/bin/activate && pytest
```

## Product surface (current)

- Auth: register / login / refresh / logout / change password / delete account / forgot+reset password
- Decks & cards CRUD (rich text, KaTeX/MathLive, images)
- Review session (SM-2 grades 0–3, Again requeues in-session)
- Dashboard aggregate + stats (streak timezone-aware)
- PDF attach (reference only — not card generation yet)

Roadmap / nice-to-haves live in GitHub issues labeled [`v2`](https://github.com/jfachard/Memora/issues?q=is%3Aissue+is%3Aopen+label%3Av2).

## Repo layout

```
Memora/
├── app/
│   ├── api/          # FastAPI
│   ├── web/          # Next.js
│   └── mobile/       # Expo
├── packages/
│   └── shared/       # @memora/shared
├── scripts/          # e.g. create-v2-issues.sh
├── package.json      # npm workspaces + turbo
└── turbo.json
```

## License

ISC — `jfachard`
