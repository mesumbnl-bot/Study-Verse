import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  badgesTable,
  userBadgesTable,
  dailyRewardsTable,
} from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const DEFAULT_USER_ID = 1;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export const leaderboardRouter = Router();
export const badgesRouter = Router();
export const dailyRewardRouter = Router();

leaderboardRouter.get("/", async (req, res) => {
  const { limit } = req.query as Record<string, string>;
  const users = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.xp))
    .limit(limit ? parseInt(limit) : 20);
  return res.json(
    users.map((u, i) => ({
      rank: i + 1,
      userId: u.id,
      username: u.username,
      avatarUrl: u.avatarUrl,
      xp: u.xp,
      level: u.level,
      streak: u.streak,
      quizzesTaken: u.totalQuizzesTaken,
    })),
  );
});

badgesRouter.get("/", async (req, res) => {
  const allBadges = await db.select().from(badgesTable);
  const earned = await db
    .select()
    .from(userBadgesTable)
    .where(eq(userBadgesTable.userId, DEFAULT_USER_ID));
  const earnedSet = new Map(earned.map((e) => [e.badgeId, e]));

  return res.json(
    allBadges.map((b) => ({
      ...b,
      isEarned: earnedSet.has(b.id),
      earnedAt: earnedSet.get(b.id)?.earnedAt?.toISOString() ?? null,
    })),
  );
});

dailyRewardRouter.post("/", async (req, res) => {
  const today = todayStr();
  const existing = await db.query.dailyRewardsTable.findFirst({
    where: (t, { and, eq, sql }) =>
      and(eq(t.userId, DEFAULT_USER_ID), sql`date(${t.claimedAt}) = ${today}`),
  });

  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, DEFAULT_USER_ID),
  });

  if (existing) {
    return res.json({
      coinsEarned: existing.coinsEarned,
      xpEarned: existing.xpEarned,
      alreadyClaimed: true,
      streakDay: user?.streak ?? 1,
      bonusMultiplier: 1,
    });
  }

  const streak = (user?.streak ?? 0) + 1;
  const bonusMultiplier = streak >= 7 ? 2 : streak >= 3 ? 1.5 : 1;
  const coinsEarned = Math.round(50 * bonusMultiplier);
  const xpEarned = Math.round(30 * bonusMultiplier);

  await db.insert(dailyRewardsTable).values({
    userId: DEFAULT_USER_ID,
    coinsEarned,
    xpEarned,
    streakDay: streak,
  });
  if (user) {
    await db
      .update(usersTable)
      .set({ coins: user.coins + coinsEarned, xp: user.xp + xpEarned, streak })
      .where(eq(usersTable.id, DEFAULT_USER_ID));
  }

  return res.json({
    coinsEarned,
    xpEarned,
    alreadyClaimed: false,
    streakDay: streak,
    bonusMultiplier,
  });
});
