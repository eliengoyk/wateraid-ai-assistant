import { Router } from "express";
import { extractTranscript, findSimilarPast } from "../extract.js";
import { insertTranscript, getAllDecisionsWithContext, countTranscripts } from "../db.js";
import { sampleTranscripts } from "../fixtures/sample-transcripts.js";

export const seedRouter = Router();

seedRouter.post("/", async (_req, res) => {
  if (countTranscripts() > 0) {
    return res.status(409).json({ error: "Transcripts already exist; seed only runs on an empty database." });
  }

  try {
    const inserted: { transcriptId: number; title: string }[] = [];
    for (const sample of sampleTranscripts) {
      const extracted = await extractTranscript(sample.text);
      const pastDecisions = getAllDecisionsWithContext() as any[];
      const transcriptId = insertTranscript(sample.title, sample.text, extracted);
      await findSimilarPast(extracted, pastDecisions);
      inserted.push({ transcriptId, title: sample.title });
    }
    res.json({ inserted });
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? "Failed to seed sample data" });
  }
});
