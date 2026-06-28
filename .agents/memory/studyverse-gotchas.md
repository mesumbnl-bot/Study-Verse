---
name: StudyVerse gotchas
description: Sharp edges and non-obvious behaviors in the StudyVerse codebase
---

- **API rebuild**: After editing any route file in `artifacts/api-server/src/routes/`, restart the "API Server" workflow — it runs esbuild before node.
- **Analytics subjects SQL**: Use Drizzle `.leftJoin(quizzesTable, eq(quizzesTable.id, sessionsTable.quizId))` — raw SQL joins like `.leftJoin(sql\`quizzes q\`, ...)` fail with Drizzle.
- **claimDailyReward**: `useClaimDailyReward` mutation takes `void`. Call `mutate()` not `mutate({})` — passing an object causes TypeScript errors.
- **framer-motion React conflict**: vite.config already has `resolve.dedupe: ["react", "react-dom"]` — this solves the "Cannot read properties of null (useContext)" error.
- **Vite BASE_PATH**: All pages use `WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}` — do not use root-relative API paths.
