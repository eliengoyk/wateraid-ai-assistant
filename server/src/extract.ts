import { getClient, MODEL, extractJson } from "./anthropic.js";
import {
  ExtractedTranscriptSchema,
  SimilarPastMatchSchema,
  QueryAnswerSchema,
  ThemeSchema,
  type ExtractedTranscript,
  type SimilarPastMatch,
  type QueryAnswer,
  type Theme,
} from "./types.js";
import { z } from "zod";

async function askForJson(prompt: string): Promise<unknown> {
  const client = getClient();
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });
  const text = message.content.filter((b) => b.type === "text").map((b) => (b as any).text).join("\n");
  return extractJson(text);
}

export async function extractTranscript(rawText: string): Promise<ExtractedTranscript> {
  const prompt = `You are analyzing a meeting transcript for an institutional-memory system. Extract structured data as JSON only, no prose, matching exactly this shape:

{
  "decisions": [{ "decision": string, "rationale": string, "alternativesConsidered": string[], "dataReferenced": string[], "quote": string }],
  "questionsRaised": [{ "question": string, "quote": string }],
  "solutionsAttempted": [{ "solution": string, "result": string, "quote": string }],
  "outcomesStated": [{ "outcome": string, "quote": string }],
  "openCommitments": [{ "commitment": string, "owner": string | null, "quote": string }]
}

Rules:
- "quote" must be a verbatim short excerpt from the transcript supporting that item.
- "rationale" is the stated reason behind the decision, drawn from the transcript, not your own inference.
- Only include items actually present in the transcript. Use empty arrays where nothing applies.
- Output raw JSON only.

Transcript:
"""
${rawText}
"""`;

  const json = await askForJson(prompt);
  return ExtractedTranscriptSchema.parse(json);
}

export async function findSimilarPast(
  newExtracted: ExtractedTranscript,
  pastDecisions: { transcript_id: number; transcript_title: string; decision: string }[]
): Promise<SimilarPastMatch[]> {
  if (pastDecisions.length === 0 || newExtracted.decisions.length === 0) return [];

  const prompt = `New decisions from a meeting just held:
${newExtracted.decisions.map((d, i) => `${i + 1}. ${d.decision}`).join("\n")}

Past decisions on record:
${pastDecisions.map((d) => `[transcriptId=${d.transcript_id}] ${d.decision} (from "${d.transcript_title}")`).join("\n")}

Identify past decisions that address a similar situation, problem, or theme as one of the new decisions. Return JSON only, an array of:
[{ "pastTranscriptId": number, "pastDecision": string, "whyItMatches": string }]

Only include genuine matches. If there are none, return [].`;

  const json = await askForJson(prompt);
  return z.array(SimilarPastMatchSchema).parse(json);
}

export async function answerQuery(
  question: string,
  decisions: {
    id: number;
    decision: string;
    rationale: string;
    quote: string;
    transcript_id: number;
    transcript_title: string;
  }[],
  outcomes: { id: number; outcome: string; quote: string; transcript_id: number; transcript_title: string }[],
  solutions: {
    id: number;
    solution: string;
    result: string;
    quote: string;
    transcript_id: number;
    transcript_title: string;
  }[] = []
): Promise<QueryAnswer> {
  const prompt = `You answer questions about an organization's past decisions and the problems it has already solved, using only the evidence provided below. Cite specific evidence; do not invent facts not present in the evidence. If a question describes an error or issue someone is stuck on, prioritize "Solutions attempted" entries that addressed the same or a similar problem, and lead the answer with what fixed it (or what was tried and didn't work) before adding decision/outcome context.

Decisions on record:
${decisions
  .map((d) => `[id=${d.id} transcriptId=${d.transcript_id}] "${d.decision}" — rationale: ${d.rationale} — quote: "${d.quote}" (from "${d.transcript_title}")`)
  .join("\n")}

Solutions attempted on record:
${solutions
  .map((s) => `[id=${s.id} transcriptId=${s.transcript_id}] "${s.solution}" — result: ${s.result} — quote: "${s.quote}" (from "${s.transcript_title}")`)
  .join("\n")}

Outcomes on record:
${outcomes
  .map((o) => `[id=${o.id} transcriptId=${o.transcript_id}] "${o.outcome}" — quote: "${o.quote}" (from "${o.transcript_title}")`)
  .join("\n")}

Question: ${question}

Return JSON only in this shape:
{
  "answer": string,
  "evidence": [{ "transcriptId": number, "quote": string, "sourceType": "decision" | "outcome" | "solution", "label": string }]
}

If the evidence does not support an answer, say so plainly in "answer" and return an empty evidence array.`;

  const json = await askForJson(prompt);
  return QueryAnswerSchema.parse(json);
}

export async function summarizeThemes(
  decisions: { id: number; decision: string; rationale: string; transcript_id: number; transcript_title: string }[],
  outcomes: { id: number; outcome: string; transcript_id: number; transcript_title: string }[]
): Promise<Theme[]> {
  if (decisions.length === 0) return [];

  const prompt = `Across the decisions and outcomes from multiple meetings below, identify the recurring themes — problems or topics that came up in more than one meeting, or a single dominant theme if there's only one meeting worth grouping.

Decisions:
${decisions
  .map((d) => `[transcriptId=${d.transcript_id}] "${d.decision}" — ${d.rationale} (from "${d.transcript_title}")`)
  .join("\n")}

Outcomes:
${outcomes.map((o) => `[transcriptId=${o.transcript_id}] "${o.outcome}" (from "${o.transcript_title}")`).join("\n")}

Return JSON only, an array of:
[{ "theme": string, "description": string, "transcriptIds": number[] }]

Each theme's "transcriptIds" should list every transcript that touched on it. Keep themes specific and grounded in the evidence above, not generic.`;

  const json = await askForJson(prompt);
  return z.array(ThemeSchema).parse(json);
}
