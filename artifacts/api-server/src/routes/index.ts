import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { usersRouter } from "./users";
import { quizzesRouter } from "./quizzes";
import { sessionsRouter } from "./sessions";
import { flashcardsRouter } from "./flashcards";
import { leaderboardRouter, badgesRouter, dailyRewardRouter } from "./gamification";
import { analyticsRouter } from "./analytics";
import { notesRouter } from "./notes";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/quizzes", quizzesRouter);
router.use("/sessions", sessionsRouter);
router.use("/flashcards", flashcardsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/badges", badgesRouter);
router.use("/daily-reward", dailyRewardRouter);
router.use("/analytics", analyticsRouter);
router.use("/notes", notesRouter);

export default router;
