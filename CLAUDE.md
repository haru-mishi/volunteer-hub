# VolunteerHub — guide for Claude

University Final Project (group of 3–5): a community volunteer board built as a **Modern Decoupled SPA**.
Graded on a rubric (see "Rubric rules" below), so those constraints are hard requirements, not preferences.
UI text and README are in **Thai**; code, comments and commit messages are in English.

## Layout

```
client/   Vite + React 19 + TS, React Router v7, Zustand, TanStack Query v5, Tailwind v4 + daisyUI v5
server/   Express 5 + TS (ESM, NodeNext → imports end in .js), zod v4, Prisma 6 + PostgreSQL
  prisma/schema.prisma, migrations/, seed.ts
  src/app.ts (Express app, no listen) · src/index.ts (listen) · controllers/ routes/ validators/ middlewares/ lib/
render.yaml                      Render Blueprint (API + Postgres, free plan)
.github/workflows/deploy-pages.yml  builds client → GitHub Pages
```

## Commands

```bash
# server (port 4000; port 3000 is taken by another app on the dev machine)
cd server && npm run dev          # tsx watch
npm test                          # 18 node:test tests; needs migrated + seeded DB
npx tsc --noEmit                  # type-check
npx prisma migrate deploy && npx prisma db seed
npx prisma studio

# client (port 5173)
cd client && npm run dev
npx tsc --noEmit
```

Local DB without PostgreSQL installed: `npx prisma dev --name volunteer-hub` (DB on localhost:51214, shadow on 51215).
- `DATABASE_URL` must end with `&pgbouncer=true` (PGlite can't reuse prepared statements → "prepared statement already exists").
- `prisma migrate dev` fails (P3006) because the DB is `template1`. Create migrations with
  `prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url <51215 url> --script > prisma/migrations/<ts>_<name>/migration.sql`
  then `prisma migrate deploy`.
- Background servers: run with `node --import tsx src/index.ts`; `npx tsx` leaves orphan node processes when stopped.

## Rubric rules (do not break)

- **Dual state:** Zustand = client-only state (bookmark IDs, theme, view mode, filters, toasts, auth *token*).
  TanStack Query = everything from the DB (activities, categories, the logged-in user via `useAuth()`/`["me"]`).
  Never copy DB data into Zustand.
- **Zero-refresh:** every mutation calls `queryClient.invalidateQueries` (see `useInvalidateActivities`, `useInvalidateRegistrations`).
- **TypeScript:** no `any`, no `@ts-ignore`; both sides must pass `tsc --noEmit`.
- **REST + status codes:** 200/201/204, 400 (zod/JSON/FK), 401 (no/bad token), 403 (role/ownership), 404, 409 (duplicate/full/closed).
  Errors flow through `middlewares/error.ts` (Express 5 forwards async throws; throw `HttpError`).
- **UI:** responsive, skeleton while loading, `ErrorAlert` on errors, no blank screens (`RouteErrorPage` is the router ErrorBoundary).
- **Seed ≥ 40 rows** (currently 42 activities). Submission ZIP must not contain `node_modules`, `dist` or `.env`.

## Auth model

- Roles: `USER`, `ADMIN` (enum). Public sign-up always creates USER; admins come from the seed only.
- Passwords: Node `scrypt` (`lib/password.ts`). JWT (7d) signed with `JWT_SECRET`; `requireAuth` reloads the user from the DB each request.
- USER: join activities, edit note / cancel **own** registrations (ownership checked in `registration.controller.ts`), edit own profile.
- ADMIN: activity CRUD, participant lists, remove any registration.
- Demo accounts (seed): `admin@volunteerhub.test` / `Admin1234`, `user@volunteerhub.test` / `User1234` (+4 users, same password).

## Gotchas already hit

- zod v4 applies `.default()` inside `.partial()` → PATCH schemas must be built from fields **without** defaults (`activityFields.partial()`).
- Optional fields: transform only `"" → null`; leave `undefined` alone, or a partial update wipes the column (phone-on-password-change bug).
- Logout: Zustand updates render synchronously, so clearing the token on a protected page makes its guard redirect to /login.
  Layout navigates to "/" first and clears the token in an effect once the path is "/".
- Router `basename` = `import.meta.env.BASE_URL`; Pages build uses `vite build --base=/volunteer-hub/`.
  In Git Bash locally prefix with `MSYS_NO_PATHCONV=1` or the path gets mangled.
- Theme is applied to `<html data-theme>` from `uiStore` at module load (avoids a flash of the default theme).
- Activity photos are Unsplash IDs chosen per category/keyword in `seed.ts` (verified to match topics).

## Deploy

- Frontend: https://haru-mishi.github.io/volunteer-hub/ — auto-deploys on push to `main` (paths `client/**`); API URL from repo variable `VITE_API_URL`.
- API: https://volunteer-hub-api.onrender.com — Render Blueprint `volunteer-hub` (free; sleeps after 15 min idle, ~1 min cold start;
  free Postgres expires ~2026-12-30). Start command runs `migrate deploy` and `db seed -- --if-empty` (never wipes real data).
- CORS origin on Render: `https://haru-mishi.github.io`.
- Repo is public: never commit `.env`. Git identity in this repo uses the GitHub noreply email.
