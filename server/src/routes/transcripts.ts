import { Router } from "express";
import { z } from "zod";
import { extractTranscript, findSimilarPast } from "../extract.js";
import {
  insertTranscript,
  listTranscripts,
  getTranscriptDetail,
  getAllDecisionsWithContext,
  getAllSolutionsWithContext,
} from "../db.js";

export const transcriptsRouter = Router();

const IngestBody = z.object({
  title: z.string().max(200).optional(),
  text: z.string().min(1, "Transcript text is required"),
});

transcriptsRouter.post("/", async (req, res) => {
  const parsed = IngestBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  }
  const { text } = parsed.data;
  const title = parsed.data.title?.trim() || `Meeting — ${new Date().toLocaleDateString()}`;

  try {
    const extracted = await extractTranscript(text);
    const pastDecisions = getAllDecisionsWithContext() as any[];
    const pastSolutions = getAllSolutionsWithContext() as any[];
    const transcriptId = insertTranscript(title, text, extracted);
    const similarPast = await findSimilarPast(extracted, pastDecisions, pastSolutions);

    res.json({ transcriptId, title, extracted, similarPast });
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? "Failed to process transcript" });
  }
});

transcriptsRouter.get("/", (_req, res) => {
  res.json(listTranscripts());
});

transcriptsRouter.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  const detail = getTranscriptDetail(id);
  if (!detail) return res.status(404).json({ error: "Not found" });
  res.json(detail);
});
