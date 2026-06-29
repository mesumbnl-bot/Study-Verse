import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  progressTable,
  sessionsTable,
  quizzesTable,
} from "@workspace/db";
import { eq, desc, sql, and, gte } from "drizzle-orm";

export const analyticsRouter = Router();
const DEFAULT_USER_ID = 1;

analyticsRouter.get("/overview", async (req, res) => {
  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, DEFAULT_USER_ID),
  });
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const allUsers = await db
    .select({ xp: usersTable.xp })
    .from(usersTable)
    .orderBy(desc(usersTable.xp));
  const rank = allUsers.findIndex((u) => u.xp <= user.xp) + 1 || 1;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyProgress = await db
    .select({ xpGained: sql<number>`sum(xp_gained)::int` })
    .from(progressTable)
    .where(
      and(
        eq(progressTable.userId, DEFAULT_USER_ID),
        gte(progressTable.date, weekAgo.toISOString().slice(0, 10)),
      ),
    );
  const weeklyXP = weeklyProgress[0]?.xpGained ?? 0;

  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const monthlyProgress = await db
    .select({ quizzesTaken: sql<number>`sum(quizzes_taken)::int` })
    .from(progressTable)
    .where(
      and(
        eq(progressTable.userId, DEFAULT_USER_ID),
        gte(progressTable.date, monthAgo.toISOString().slice(0, 10)),
      ),
    );
  const monthlyQuizzes = monthlyProgress[0]?.quizzesTaken ?? 0;

  const overallAccuracy =
    user.totalQuestions > 0
      ? Math.round((user.totalCorrectAnswers / user.totalQuestions) * 100)
      : 0;

  return res.json({
    totalXP: user.xp,
    totalQuizzesTaken: user.totalQuizzesTaken,
    totalCorrectAnswers: user.totalCorrectAnswers,
    overallAccuracy,
    currentStreak: user.streak,
    longestStreak: user.longestStreak,
    level: user.level,
    rank,
    weeklyXP,
    monthlyQuizzes,
  });
});

analyticsRouter.get("/progress", async (req, res) => {
  const { period } = req.query as Record<string, string>;
  const days = period === "month" ? 30 : 7;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const rows = await db
    .select()
    .from(progressTable)
    .where(
      and(
        eq(progressTable.userId, DEFAULT_USER_ID),
        gte(progressTable.date, cutoffStr),
      ),
    )
    .orderBy(progressTable.date);

  res.json(
    rows.map((r) => ({
      date: r.date,
      xp: r.xpGained,
      quizzesTaken: r.quizzesTaken,
      accuracy:
        r.totalAnswers > 0
          ? Math.round((r.correctAnswers / r.totalAnswers) * 100)
          : 0,
    })),
  );
});

analyticsRouter.get("/subjects", async (req, res) => {
  const sessions = await db
    .select({
      category: quizzesTable.category,
      correctAnswers: sql<number>`sum(${sessionsTable.correctAnswers})::int`,
      totalQuestions: sql<number>`sum(${sessionsTable.totalQuestions})::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(sessionsTable)
    .leftJoin(quizzesTable, eq(quizzesTable.id, sessionsTable.quizId))
    .where(
      and(
        eq(sessionsTable.userId, DEFAULT_USER_ID),
        eq(sessionsTable.status, "completed"),
      ),
    )
    .groupBy(quizzesTable.category);

  res.json(
    sessions.map((s) => ({
      subject: s.category ?? "Other",
      accuracy:
        (s.totalQuestions ?? 0) > 0
          ? Math.round(
              ((s.correctAnswers ?? 0) / (s.totalQuestions ?? 1)) * 100,
            )
          : 0,
      quizzesTaken: s.count,
      totalQuestions: s.totalQuestions ?? 0,
      correctAnswers: s.correctAnswers ?? 0,
    })),
  );
});
