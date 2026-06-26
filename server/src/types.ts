import { z } from "zod";

export const DecisionSchema = z.object({
  decision: z.string(),
  rationale: z.string(),
  alternativesConsidered: z.array(z.string()).default([]),
  dataReferenced: z.array(z.string()).default([]),
  quote: z.string(),
});

export const QuestionSchema = z.object({
  question: z.string(),
  quote: z.string(),
});

export const SolutionSchema = z.object({
  solution: z.string(),
  result: z.string(),
  quote: z.string(),
});

export const OutcomeSchema = z.object({
  outcome: z.string(),
  quote: z.string(),
});

export const CommitmentSchema = z.object({
  commitment: z.string(),
  owner: z.string().nullable().default(null),
  quote: z.string(),
});

export const ExtractedTranscriptSchema = z.object({
  decisions: z.array(DecisionSchema).default([]),
  questionsRaised: z.array(QuestionSchema).default([]),
  solutionsAttempted: z.array(SolutionSchema).default([]),
  outcomesStated: z.array(OutcomeSchema).default([]),
  openCommitments: z.array(CommitmentSchema).default([]),
});

export type Decision = z.infer<typeof DecisionSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Solution = z.infer<typeof SolutionSchema>;
export type Outcome = z.infer<typeof OutcomeSchema>;
export type Commitment = z.infer<typeof CommitmentSchema>;
export type ExtractedTranscript = z.infer<typeof ExtractedTranscriptSchema>;

export const SimilarPastMatchSchema = z.object({
  pastTranscriptId: z.number(),
  sourceType: z.enum(["decision", "solution"]),
  pastItem: z.string(),
  whyItMatches: z.string(),
});
export type SimilarPastMatch = z.infer<typeof SimilarPastMatchSchema>;

export const ThemeSchema = z.object({
  theme: z.string(),
  description: z.string(),
  transcriptIds: z.array(z.number()),
});
export type Theme = z.infer<typeof ThemeSchema>;

export const QueryAnswerSchema = z.object({
  answer: z.string(),
  evidence: z.array(
    z.object({
      transcriptId: z.number(),
      quote: z.string(),
      sourceType: z.enum(["decision", "outcome", "solution", "question", "commitment"]),
      label: z.string(),
    })
  ),
});
export type QueryAnswer = z.infer<typeof QueryAnswerSchema>;
