import { Router, type IRouter } from "express";
import { db, sessionsTable, insertSessionSchema } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/sessions", async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(sessionsTable)
      .orderBy(desc(sessionsTable.createdAt));
    res.json(sessions);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch sessions");
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

router.post("/sessions", async (req, res) => {
  const parsed = insertSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid session data", details: parsed.error.issues });
    return;
  }
  try {
    const [inserted] = await db
      .insert(sessionsTable)
      .values(parsed.data)
      .onConflictDoUpdate({
        target: sessionsTable.id,
        set: { consentChecked: parsed.data.consentChecked },
      })
      .returning();
    res.status(201).json(inserted);
  } catch (err) {
    req.log.error({ err }, "Failed to save session");
    res.status(500).json({ error: "Failed to save session" });
  }
});

router.patch("/sessions/:id", async (req, res) => {
  const { consentChecked } = req.body as { consentChecked?: boolean };
  if (typeof consentChecked !== "boolean") {
    res.status(400).json({ error: "consentChecked must be a boolean" });
    return;
  }
  try {
    await db
      .update(sessionsTable)
      .set({ consentChecked })
      .where(eq(sessionsTable.id, req.params.id));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to update session consent");
    res.status(500).json({ error: "Failed to update session" });
  }
});

router.delete("/sessions/:id", async (req, res) => {
  try {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, req.params.id));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete session");
    res.status(500).json({ error: "Failed to delete session" });
  }
});

router.delete("/sessions", async (req, res) => {
  try {
    await db.delete(sessionsTable);
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to clear sessions");
    res.status(500).json({ error: "Failed to clear sessions" });
  }
});

export default router;
