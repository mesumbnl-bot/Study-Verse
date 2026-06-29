import { Router } from "express";
import { db } from "@workspace/db";
import { notesTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";

export const notesRouter = Router();
const DEFAULT_USER_ID = 1;

function parseNote(n: typeof notesTable.$inferSelect) {
  return {
    ...n,
    tags: JSON.parse(n.tags ?? "[]"),
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  };
}

notesRouter.get("/", async (req, res) => {
  const { search, folder } = req.query as Record<string, string>;
  const conditions: any[] = [eq(notesTable.userId, DEFAULT_USER_ID)];
  if (folder) conditions.push(eq(notesTable.folder, folder));
  if (search) conditions.push(ilike(notesTable.title, `%${search}%`));

  const notes = await db
    .select()
    .from(notesTable)
    .where(and(...conditions));
  return res.json(notes.map(parseNote));
});

notesRouter.post("/", async (req, res) => {
  const { title, content, folder, tags } = req.body;
  const inserted = await db
    .insert(notesTable)
    .values({
      userId: DEFAULT_USER_ID,
      title,
      content: content ?? "",
      folder: folder ?? "General",
      tags: JSON.stringify(tags ?? []),
    })
    .returning();
  return res.status(201).json(parseNote(inserted[0]));
});

notesRouter.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const note = await db.query.notesTable.findFirst({
    where: and(eq(notesTable.id, id), eq(notesTable.userId, DEFAULT_USER_ID)),
  });
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }
  return res.json(parseNote(note));
});

notesRouter.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, content, folder, tags } = req.body;
  const updated = await db
    .update(notesTable)
    .set({
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(folder !== undefined && { folder }),
      ...(tags !== undefined && { tags: JSON.stringify(tags) }),
      updatedAt: new Date(),
    })
    .where(eq(notesTable.id, id))
    .returning();
  return res.json(parseNote(updated[0]));
});

notesRouter.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(notesTable).where(eq(notesTable.id, id));
  return res.status(204).send();
});
