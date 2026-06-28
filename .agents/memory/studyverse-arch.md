---
name: StudyVerse architecture
description: Key decisions for the StudyVerse gamified study platform
---

- Single demo user `DEFAULT_USER_ID = 1` across all routes — no auth, auto-creates user on first `/api/users/me` call.
- Contract-first: `lib/api-spec/openapi.yaml` → Orval codegen → `lib/api-client-react/src/generated/api.ts`. Always use generated hooks.
- Dark theme default: `--background: 240 10% 4%`, `--primary: 262 80% 65%` (purple), `--accent: 210 100% 60%` (blue). `.glass` utility in `index.css`.
- gamification.ts exports named routers: `leaderboardRouter`, `badgesRouter`, `dailyRewardRouter`.
- Analytics rank computed in-memory by sorting all users by XP descending.

**Why:** Maximizes demo-ability without auth complexity; codegen ensures type safety across stack.
