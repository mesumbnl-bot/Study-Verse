import { Router } from "express";
import { db } from "@workspace/db";
import { flashcardsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

export const flashcardsRouter = Router();
const DEFAULT_USER_ID = 1;

flashcardsRouter.get("/", async (req, res) => {
  const { category, bookmarked } = req.query as Record<string, string>;
  const conditions: any[] = [eq(flashcardsTable.userId, DEFAULT_USER_ID)];
  if (category) conditions.push(eq(flashcardsTable.category, category));
  if (bookmarked === "true") conditions.push(eq(flashcardsTable.isBookmarked, true));

  const cards = await db.select().from(flashcardsTable).where(and(...conditions));
  res.json(cards.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })));
});

flashcardsRouter.post("/", async (req, res) => {
  const { front, back, category, difficulty } = req.body;
  const inserted = await db.insert(flashcardsTable).values({
    userId: DEFAULT_USER_ID, front, back, category, difficulty,
  }).returning();
  const card = inserted[0];
  res.status(201).json({ ...card, createdAt: card.createdAt.toISOString() });
});

flashcardsRouter.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { front, back, category, difficulty } = req.body;
  const updated = await db.update(flashcardsTable).set({
    ...(front && { front }), ...(back && { back }),
    ...(category && { category }), ...(difficulty !== undefined && { difficulty }),
  }).where(eq(flashcardsTable.id, id)).returning();
  const card = updated[0];
  res.json({ ...card, createdAt: card.createdAt.toISOString() });
});

flashcardsRouter.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(flashcardsTable).where(eq(flashcardsTable.id, id));
  res.status(204).send();
});

flashcardsRouter.patch("/:id/bookmark", async (req, res) => {
  const id = parseInt(req.params.id);
  const card = await db.query.flashcardsTable.findFirst({ where: eq(flashcardsTable.id, id) });
  if (!card) return res.status(404).json({ error: "Flashcard not found" });
  const updated = await db.update(flashcardsTable).set({ isBookmarked: !card.isBookmarked })
    .where(eq(flashcardsTable.id, id)).returning();
  const c = updated[0];
  res.json({ ...c, createdAt: c.createdAt.toISOString() });
});
