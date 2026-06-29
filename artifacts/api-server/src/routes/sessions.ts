import { Router } from "express";
import { db } from "@workspace/db";
import {
  sessionsTable,
  quizzesTable,
  questionsTable,
  usersTable,
  progressTable,
} from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

export const sessionsRouter = Router();

const DEFAULT_USER_ID = 1;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function calcLevel(xp: number) {
  return Math.floor(xp / 500) + 1;
}

sessionsRouter.get("/", async (req, res) => {
  const { limit } = req.query as Record<string, string>;
  const sessions = await db
    .select({
      session: sessionsTable,
      quizTitle: quizzesTable.title,
    })
    .from(sessionsTable)
    .leftJoin(quizzesTable, eq(sessionsTable.quizId, quizzesTable.id))
    .where(eq(sessionsTable.userId, DEFAULT_USER_ID))
    .orderBy(desc(sessionsTable.startedAt))
    .limit(limit ? parseInt(limit) : 20);

  return res.json(
    sessions.map(({ session, quizTitle }) => ({
      ...session,
      quizTitle: quizTitle ?? "",
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt?.toISOString() ?? null,
    })),
  );
});

sessionsRouter.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({ session: sessionsTable, quizTitle: quizzesTable.title })
    .from(sessionsTable)
    .leftJoin(quizzesTable, eq(sessionsTable.quizId, quizzesTable.id))
    .where(eq(sessionsTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  const { session, quizTitle } = row;
  return res.json({
    ...session,
    quizTitle: quizTitle ?? "",
    startedAt: session.startedAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
  });
});

sessionsRouter.post("/", async (req, res) => {
  const { quizId } = req.body;
  const quiz = await db.query.quizzesTable.findFirst({
    where: eq(quizzesTable.id, quizId),
  });
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const inserted = await db
    .insert(sessionsTable)
    .values({
      quizId,
      userId: DEFAULT_USER_ID,
      status: "in_progress",
    })
    .returning();
  const session = inserted[0];
  return res
    .status(201)
    .json({
      ...session,
      quizTitle: quiz.title,
      startedAt: session.startedAt.toISOString(),
      completedAt: null,
    });
});

sessionsRouter.post("/:id/submit", async (req, res) => {
  const id = parseInt(req.params.id);
  const { answers, timeTaken } = req.body;

  const session = await db.query.sessionsTable.findFirst({
    where: eq(sessionsTable.id, id),
  });
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const questions = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.quizId, session.quizId))
    .orderBy(questionsTable.position);
  const quiz = await db.query.quizzesTable.findFirst({
    where: eq(quizzesTable.id, session.quizId),
  });

  let correctAnswers = 0;
  for (let i = 0; i < questions.length; i++) {
    if (answers[i] === questions[i].correctIndex) correctAnswers++;
  }
  const totalQuestions = questions.length;
  const accuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0;
  const xpEarned = Math.round((quiz?.xpReward ?? 50) * accuracy);
  const coinsEarned = Math.round(xpEarned / 5);
  const score = Math.round(accuracy * 100);

  await db
    .update(sessionsTable)
    .set({
      status: "completed",
      score,
      correctAnswers,
      totalQuestions,
      xpEarned,
      coinsEarned,
      timeTaken,
      completedAt: new Date(),
    })
    .where(eq(sessionsTable.id, id));

  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, DEFAULT_USER_ID),
  });
  if (user) {
    const newXp = user.xp + xpEarned;
    const newLevel = calcLevel(newXp);
    const leveledUp = newLevel > user.level;
    await db
      .update(usersTable)
      .set({
        xp: newXp,
        coins: user.coins + coinsEarned,
        level: newLevel,
        totalQuizzesTaken: user.totalQuizzesTaken + 1,
        totalCorrectAnswers: user.totalCorrectAnswers + correctAnswers,
        totalQuestions: user.totalQuestions + totalQuestions,
        lastActiveDate: todayStr(),
      })
      .where(eq(usersTable.id, DEFAULT_USER_ID));

    await db
      .update(quizzesTable)
      .set({ plays: (quiz?.plays ?? 0) + 1 })
      .where(eq(quizzesTable.id, session.quizId));

    const today = todayStr();
    const existing = await db.query.progressTable.findFirst({
      where: (t, { and, eq }) =>
        and(eq(t.userId, DEFAULT_USER_ID), eq(t.date, today)),
    });
    if (existing) {
      await db
        .update(progressTable)
        .set({
          xpGained: existing.xpGained + xpEarned,
          quizzesTaken: existing.quizzesTaken + 1,
          correctAnswers: existing.correctAnswers + correctAnswers,
          totalAnswers: existing.totalAnswers + totalQuestions,
        })
        .where(eq(progressTable.id, existing.id));
    } else {
      await db.insert(progressTable).values({
        userId: DEFAULT_USER_ID,
        date: today,
        xpGained: xpEarned,
        quizzesTaken: 1,
        correctAnswers,
        totalAnswers: totalQuestions,
      });
    }

    return res.json({
      sessionId: id,
      score,
      correctAnswers,
      totalQuestions,
      accuracy: Math.round(accuracy * 100),
      xpEarned,
      coinsEarned,
      timeTaken: timeTaken ?? 0,
      newLevel: leveledUp ? newLevel : null,
      badgesEarned: [],
    });
  }

  return res.json({
    sessionId: id,
    score,
    correctAnswers,
    totalQuestions,
    accuracy: Math.round(accuracy * 100),
    xpEarned,
    coinsEarned,
    timeTaken: timeTaken ?? 0,
    newLevel: null,
    badgesEarned: [],
  });
});
