import "dotenv/config";
import express from "express";
import cors from "cors";
import { transcriptsRouter } from "./routes/transcripts.js";
import { queryRouter } from "./routes/query.js";
import { seedRouter } from "./routes/seed.js";
import { summaryRouter } from "./routes/summary.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/transcripts", transcriptsRouter);
app.use("/api/query", queryRouter);
app.use("/api/seed", seedRouter);
app.use("/api/summary", summaryRouter);

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Decision Intelligence server listening on http://localhost:${port}`);
});
