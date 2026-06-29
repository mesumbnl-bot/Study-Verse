import { Router } from "express";
import { db, flashcardsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

export const flashcardsRouter = Router();

const DEFAULT_USER_ID = 1;

// Get all flashcards
flashcardsRouter.get("/", async (req, res) => {
  const { category, bookmarked } = req.query as Record<string, string>;

  const conditions = [eq(flashcardsTable.userId, DEFAULT_USER_ID)];

  if (category) {
    conditions.push(eq(flashcardsTable.category, category));
  }

  if (bookmarked === "true") {
    conditions.push(eq(flashcardsTable.isBookmarked, true));
  }

  const cards = await db
    .select()
    .from(flashcardsTable)
    .where(and(...conditions));

  return res.json(
    cards.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  );
});

// Create one flashcard
flashcardsRouter.post("/", async (req, res) => {
  const { front, back, category, difficulty } = req.body;

  const inserted = await db
    .insert(flashcardsTable)
    .values({
      userId: DEFAULT_USER_ID,
      front,
      back,
      category,
      difficulty,
    })
    .returning();

  const card = inserted[0];

  return res.status(201).json({
    ...card,
    createdAt: card.createdAt.toISOString(),
  });
});

// Bulk Import
flashcardsRouter.post("/bulk", async (req, res) => {
  const cards = req.body;

  const data = cards.map((card: any) => ({
    userId: DEFAULT_USER_ID,
    front: card.front,
    back: card.back,
    category: card.category,
    difficulty: card.difficulty,
  }));

  const inserted = await db.insert(flashcardsTable).values(data).returning();

  return res.status(201).json({
    success: true,
    inserted: inserted.length,
  });
});

// Update flashcard
flashcardsRouter.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);

  const { front, back, category, difficulty } = req.body;

  const updated = await db
    .update(flashcardsTable)
    .set({
      ...(front && { front }),
      ...(back && { back }),
      ...(category && { category }),
      ...(difficulty !== undefined && { difficulty }),
    })
    .where(eq(flashcardsTable.id, id))
    .returning();

  if (!updated.length) {
    return res.status(404).json({
      error: "Flashcard not found",
    });
  }

  const card = updated[0];

  return res.json({
    ...card,
    createdAt: card.createdAt.toISOString(),
  });
});

// Delete flashcard
flashcardsRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  await db.delete(flashcardsTable).where(eq(flashcardsTable.id, id));

  return res.status(204).send();
});

// Toggle bookmark
flashcardsRouter.patch("/:id/bookmark", async (req, res) => {
  const id = Number(req.params.id);

  const card = await db.query.flashcardsTable.findFirst({
    where: eq(flashcardsTable.id, id),
  });

  if (!card) {
    return res.status(404).json({
      error: "Flashcard not found",
    });
  }

  const updated = await db
    .update(flashcardsTable)
    .set({
      isBookmarked: !card.isBookmarked,
    })
    .where(eq(flashcardsTable.id, id))
    .returning();

  const result = updated[0];

  return res.json({
    ...result,
    createdAt: result.createdAt.toISOString(),
  });
});
