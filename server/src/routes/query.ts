import { Router } from "express";
import { z } from "zod";
import { answerQuery } from "../extract.js";
import { getAllDecisionsWithContext, getAllOutcomesWithContext, getAllSolutionsWithContext } from "../db.js";

export const queryRouter = Router();

const QueryBody = z.object({
  question: z.string().min(1, "Question is required"),
});

queryRouter.post("/", async (req, res) => {
  const parsed = QueryBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  }

  const decisions = getAllDecisionsWithContext() as any[];
  const outcomes = getAllOutcomesWithContext() as any[];
  const solutions = getAllSolutionsWithContext() as any[];

  if (decisions.length === 0 && outcomes.length === 0 && solutions.length === 0) {
    return res.json({
      answer: "No transcripts have been ingested yet — there's no evidence to answer from.",
      evidence: [],
    });
  }

  try {
    const result = await answerQuery(parsed.data.question, decisions, outcomes, solutions);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message ?? "Failed to answer query" });
  }
});
