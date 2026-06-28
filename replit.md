# StudyVerse

AI-powered gamified study platform — quizzes, flashcards, leaderboard, badges, analytics, and notes in one premium dark-mode app.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/studyverse run dev` — run the React frontend (port 19422, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS v4 + framer-motion + recharts + lucide-react + shadcn/ui
- API: Express 5, mounted at `/api`
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle for API)

## Where things live

- `artifacts/studyverse/src/pages/` — all page components (Landing, Dashboard, QuizHub, QuizPage, Flashcards, Leaderboard, Analytics, Notes, Badges, Profile, Login, Signup)
- `artifacts/studyverse/src/components/Navbar.tsx` — shared nav (active link highlighting, XP display, theme toggle)
- `artifacts/studyverse/src/index.css` — dark purple/blue theme variables + `.glass` glassmorphism class
- `artifacts/api-server/src/routes/` — Express route handlers (users, quizzes, sessions, flashcards, gamification, analytics, notes)
- `lib/api-spec/openapi.yaml` — single source of truth for API contract
- `lib/api-client-react/src/generated/api.ts` — all generated React Query hooks
- `lib/db/src/schema/` — Drizzle schema (users, quizzes, questions, sessions, flashcards, gamification, notes)

## Architecture decisions

- **Demo mode**: `DEFAULT_USER_ID = 1` used across all routes — single seeded user, no auth required.
- **Contract-first API**: OpenAPI spec → Orval codegen → typed React Query hooks. Never write fetch calls manually.
- **Theme**: dark default (`240 10% 4%` background), deep purple primary (`262 80% 65%`), electric blue accent (`210 100% 60%`). `.glass` = `bg-background/60 backdrop-blur-md border border-white/5`.
- **Named router exports**: gamification.ts exports `leaderboardRouter`, `badgesRouter`, `dailyRewardRouter`.
- **Analytics overview**: rank is computed in-memory by sorting all users by XP.

## Product

- **Landing page**: hero with animated stats, features grid, quiz categories, testimonials, pricing, FAQ, CTA
- **Dashboard**: XP/level progress bar, stat cards, featured quizzes, recent sessions, mini leaderboard
- **Quiz Hub**: searchable/filterable grid of all quizzes by category and difficulty
- **Quiz page**: timed per-question gameplay with A/B/C/D options, feedback animations, results summary
- **Flashcards**: 3D flip-card grid with bookmark/delete, category filter, create dialog
- **Leaderboard**: podium visualization + full ranked list with daily/weekly/all-time toggle
- **Analytics**: XP line chart, quizzes bar chart, subject accuracy pie chart — all from real session data
- **Notes**: split-pane editor (sidebar list + auto-saving text editor)
- **Badges**: earned vs locked grid with rarity colors (common/rare/epic/legendary)
- **Profile**: editable username, XP progress bar, stats, recent sessions, earned badges

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After editing any route file, restart the API Server workflow (it rebuilds with esbuild).
- Vite config already has `resolve.dedupe: ["react", "react-dom"]` — do not add framer-motion workarounds.
- Analytics `/subjects` endpoint joins `quiz_sessions` → `quizzes` using Drizzle `.leftJoin()`, not raw SQL.
- `useClaimDailyReward` mutation takes `void` (call `mutate()` with no args, not `mutate({})`).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
