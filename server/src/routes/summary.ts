import { Router } from "express";
import { z } from "zod";
import { summarizeThemes } from "../extract.js";
import {
  getTranscriptsByIds,
  getDecisionsForTranscripts,
  getOutcomesForTranscripts,
  getCommitmentsForTranscripts,
} from "../db.js";

export const summaryRouter = Router();

const SummaryBody = z.object({
  transcriptIds: z.array(z.number().int()).min(1, "Select at least one transcript"),
});

summaryRouter.post("/", async (req, res) => {
  const parsed = SummaryBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  }

  const { transcriptIds } = parsed.data;
  const transcripts = getTranscriptsByIds(transcriptIds);
  if (transcripts.length === 0) {
    return res.status(404).json({ error: "No matching transcripts found" });
  }

  const decisions = getDecisionsForTranscripts(transcriptIds);
  const outcomes = getOutcomesForTranscripts(transcriptIds);
  const commitments = getCommitmentsForTranscripts(transcriptIds);

  try {
    const themes = await summarizeThemes(decisions, outcomes);
    res.json({ transcripts, decisions, commitments, themes });
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? "Failed to generate summary" });
  }
});
