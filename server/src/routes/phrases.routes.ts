import { Router } from "express";
import { getDb } from "../db/connection.js";
import { queryAll, queryOne } from "../db/helpers.js";
import type { PhraseWithCategory } from "../models/index.js";

const router = Router();

router.get("/", (req, res) => {
  const db = getDb();
  const { category, level } = req.query;

  let sql = `
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM phrases p
    JOIN categories c ON c.id = p.category_id
    WHERE 1=1
  `;
  const conditions: string[] = [];

  if (category) {
    conditions.push(`c.slug = '${String(category).replace(/'/g, "''")}'`);
  }
  if (level) {
    conditions.push(`p.level = '${String(level).replace(/'/g, "''")}'`);
  }

  if (conditions.length > 0) {
    sql += " AND " + conditions.join(" AND ");
  }

  sql += " ORDER BY c.display_order, p.id";

  const phrases = queryAll<PhraseWithCategory>(db, sql);
  res.json({ ok: true, data: phrases });
});

router.get("/:id", (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const phrase = queryOne<PhraseWithCategory>(
    db,
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM phrases p
     JOIN categories c ON c.id = p.category_id
     WHERE p.id = ${Number(id)}`
  );

  if (!phrase) {
    res.status(404).json({ ok: false, error: "Phrase not found" });
    return;
  }

  res.json({ ok: true, data: phrase });
});

export default router;
