import { Router } from "express";
import { db } from "@workspace/db";
import { quizzesTable, questionsTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";

export const quizzesRouter = Router();

quizzesRouter.get("/", async (req, res) => {
  const { category, difficulty, search, limit } = req.query as Record<
    string,
    string
  >;
  const conditions: any[] = [];
  if (category) conditions.push(eq(quizzesTable.category, category));
  if (difficulty) conditions.push(eq(quizzesTable.difficulty, difficulty));
  if (search) conditions.push(ilike(quizzesTable.title, `%${search}%`));

  const quizzes = await db
    .select()
    .from(quizzesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(limit ? parseInt(limit) : 50);

  const withCounts = await Promise.all(
    quizzes.map(async (q) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(questionsTable)
        .where(eq(questionsTable.quizId, q.id));
      return {
        ...q,
        questionCount: count,
        createdAt: q.createdAt.toISOString(),
      };
    }),
  );
  return res.json(withCounts);
});

quizzesRouter.get("/categories", async (req, res) => {
  const categories = await db
    .select({
      category: quizzesTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(quizzesTable)
    .groupBy(quizzesTable.category);

  const icons: Record<string, string> = {
    NCERT: "BookOpen",
    GK: "Globe",
    IQ: "Brain",
    Coding: "Code",
    Science: "Flask",
    Math: "Calculator",
    History: "Landmark",
    Geography: "Map",
    Sports: "Trophy",
    English: "FileText",
  };
  const colors: Record<string, string> = {
    NCERT: "#6366f1",
    GK: "#8b5cf6",
    IQ: "#ec4899",
    Coding: "#06b6d4",
    Science: "#10b981",
    Math: "#f59e0b",
    History: "#ef4444",
    Geography: "#3b82f6",
    Sports: "#f97316",
    English: "#14b8a6",
  };

  return res.json(
    categories.map((c) => ({
      name: c.category,
      quizCount: c.count,
      icon: icons[c.category] ?? "Book",
      color: colors[c.category] ?? "#6366f1",
    })),
  );
});

quizzesRouter.get("/featured", async (req, res) => {
  const quizzes = await db
    .select()
    .from(quizzesTable)
    .where(eq(quizzesTable.isFeatured, true))
    .limit(6);
  const withCounts = await Promise.all(
    quizzes.map(async (q) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(questionsTable)
        .where(eq(questionsTable.quizId, q.id));
      return {
        ...q,
        questionCount: count,
        createdAt: q.createdAt.toISOString(),
      };
    }),
  );
  return res.json(withCounts);
});

quizzesRouter.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const quiz = await db.query.quizzesTable.findFirst({
    where: eq(quizzesTable.id, id),
  });
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const questions = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.quizId, id))
    .orderBy(questionsTable.position);
  const parsed = questions.map((q) => ({
    ...q,
    options: JSON.parse(q.options),
  }));

  res.json({
    ...quiz,
    questions: parsed,
    createdAt: quiz.createdAt.toISOString(),
  });
});

quizzesRouter.post("/", async (req, res) => {
  const { title, description, category, subcategory, difficulty, xpReward } =
    req.body;
  const inserted = await db
    .insert(quizzesTable)
    .values({
      title,
      description,
      category,
      subcategory,
      difficulty: difficulty ?? "medium",
      xpReward: xpReward ?? 50,
    })
    .returning();
  const quiz = inserted[0];
  return res
    .status(201)
    .json({
      ...quiz,
      questionCount: 0,
      createdAt: quiz.createdAt.toISOString(),
    });
});
