export interface Decision {
  decision: string;
  rationale: string;
  alternativesConsidered: string[];
  dataReferenced: string[];
  quote: string;
}
export interface Question {
  question: string;
  quote: string;
}
export interface Solution {
  solution: string;
  result: string;
  quote: string;
}
export interface Outcome {
  outcome: string;
  quote: string;
}
export interface Commitment {
  commitment: string;
  owner: string | null;
  quote: string;
}
export interface ExtractedTranscript {
  decisions: Decision[];
  questionsRaised: Question[];
  solutionsAttempted: Solution[];
  outcomesStated: Outcome[];
  openCommitments: Commitment[];
}
export interface SimilarPastMatch {
  pastTranscriptId: number;
  sourceType: "decision" | "solution";
  pastItem: string;
  whyItMatches: string;
}
export interface IngestResponse {
  transcriptId: number;
  title: string;
  extracted: ExtractedTranscript;
  similarPast: SimilarPastMatch[];
}
export interface TranscriptSummary {
  id: number;
  title: string;
  created_at: string;
  decision_count: number;
}
export interface TranscriptDetail {
  transcript: { id: number; title: string; raw_text: string; created_at: string };
  decisions: (Decision & { id: number })[];
  questions: (Question & { id: number })[];
  solutions: (Solution & { id: number })[];
  outcomes: (Outcome & { id: number })[];
  commitments: (Commitment & { id: number })[];
}
export interface QueryEvidence {
  transcriptId: number;
  quote: string;
  sourceType: string;
  label: string;
}
export interface QueryAnswer {
  answer: string;
  evidence: QueryEvidence[];
}
export interface Theme {
  theme: string;
  description: string;
  transcriptIds: number[];
}
export interface SummaryResponse {
  transcripts: { id: number; title: string; created_at: string }[];
  decisions: { id: number; decision: string; rationale: string; quote: string; transcript_id: number; transcript_title: string }[];
  commitments: { id: number; commitment: string; owner: string | null; quote: string; transcript_id: number; transcript_title: string }[];
  themes: Theme[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

export const api = {
  ingestTranscript: (title: string, text: string) =>
    request<IngestResponse>("/transcripts", { method: "POST", body: JSON.stringify({ title, text }) }),
  listTranscripts: () => request<TranscriptSummary[]>("/transcripts"),
  getTranscript: (id: number) => request<TranscriptDetail>(`/transcripts/${id}`),
  query: (question: string) => request<QueryAnswer>("/query", { method: "POST", body: JSON.stringify({ question }) }),
  seed: () => request<{ inserted: { transcriptId: number; title: string }[] }>("/seed", { method: "POST" }),
  summarize: (transcriptIds: number[]) =>
    request<SummaryResponse>("/summary", { method: "POST", body: JSON.stringify({ transcriptIds }) }),
};
