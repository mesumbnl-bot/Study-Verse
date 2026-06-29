import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export const usersRouter = Router();

const DEFAULT_USER_ID = 1;

function calcLevel(xp: number) {
  return Math.floor(xp / 500) + 1;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

usersRouter.get("/me", async (req, res) => {
  let user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, DEFAULT_USER_ID),
  });
  if (!user) {
    const inserted = await db
      .insert(usersTable)
      .values({
        username: "StudyVerse_User",
        email: "user@studyverse.app",
        xp: 2450,
        coins: 340,
        level: 5,
        streak: 7,
        longestStreak: 14,
        totalQuizzesTaken: 24,
        totalCorrectAnswers: 186,
        totalQuestions: 240,
        lastActiveDate: todayStr(),
      })
      .returning();
    user = inserted[0];
  }
  const accuracyRate =
    user.totalQuestions > 0
      ? Math.round((user.totalCorrectAnswers / user.totalQuestions) * 100)
      : 0;
  return res.json({
    ...user,
    accuracyRate,
    rank: 42,
    createdAt: user.createdAt.toISOString(),
  });
});

usersRouter.patch("/me", async (req, res) => {
  const { username, avatarUrl } = req.body;
  const updated = await db
    .update(usersTable)
    .set({ ...(username && { username }), ...(avatarUrl && { avatarUrl }) })
    .where(eq(usersTable.id, DEFAULT_USER_ID))
    .returning();
  const user = updated[0];
  const accuracyRate =
    user.totalQuestions > 0
      ? Math.round((user.totalCorrectAnswers / user.totalQuestions) * 100)
      : 0;
  return res.json({
    ...user,
    accuracyRate,
    rank: 42,
    createdAt: user.createdAt.toISOString(),
  });
});

usersRouter.post("/me/streak", async (req, res) => {
  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, DEFAULT_USER_ID),
  });
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const today = todayStr();
  const alreadyClaimed = user.lastActiveDate === today;
  if (alreadyClaimed) {
    return res.json({ streak: user.streak, xpEarned: 0, alreadyClaimed: true });
  }

  const xpEarned = 20;
  const newStreak = user.streak + 1;
  const newLongest = Math.max(user.longestStreak, newStreak);
  await db
    .update(usersTable)
    .set({
      streak: newStreak,
      longestStreak: newLongest,
      xp: user.xp + xpEarned,
      lastActiveDate: today,
      level: calcLevel(user.xp + xpEarned),
    })
    .where(eq(usersTable.id, DEFAULT_USER_ID));

  return res.json({ streak: newStreak, xpEarned, alreadyClaimed: false });
});
