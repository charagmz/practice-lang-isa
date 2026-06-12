import express from "express";
import cors from "cors";
import { initDb } from "./db/connection.js";
import phrasesRoutes from "./routes/phrases.routes.js";
import categoriesRoutes from "./routes/categories.routes.js";
import translationRoutes from "./routes/translation.routes.js";
import evaluationRoutes from "./routes/evaluation.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/phrases", phrasesRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api", translationRoutes);
app.use("/api", evaluationRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, data: { status: "healthy" } });
});

async function start() {
  await initDb();
  console.log("Database initialized.");

  app.listen(PORT, () => {
    console.log(`Server running at http://127.0.0.1:${PORT}`);
  });
}

start();
