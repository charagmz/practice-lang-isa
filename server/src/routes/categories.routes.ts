import { Router } from "express";
import { getDb } from "../db/connection.js";
import { queryAll } from "../db/helpers.js";
import type { Category } from "../models/index.js";

const router = Router();

router.get("/", (_req, res) => {
  const db = getDb();
  const categories = queryAll<Category>(
    db,
    "SELECT * FROM categories ORDER BY display_order"
  );
  res.json({ ok: true, data: categories });
});

export default router;
