import type { TranscriptDetail } from "../api.js";
import { Card, Quote } from "./Card.js";

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <div className="mb-5">
      <h3 className="font-medium text-sm uppercase tracking-wide text-muted mb-2">
        {title} ({count})
      </h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export function MeetingAnalysis({ detail }: { detail: TranscriptDetail }) {
  const { transcript, decisions, questions, solutions, outcomes, commitments } = detail;

  return (
    <Card>
      <h2 className="font-semibold text-lg mb-1">{transcript.title}</h2>
      <p className="text-xs text-muted mb-4">{new Date(transcript.created_at).toLocaleString()}</p>

      <Section title="Decisions" count={decisions.length}>
        {decisions.map((d) => (
          <div key={d.id} className="bg-white rounded-lg p-3">
            <p className="font-medium text-sm">{d.decision}</p>
            <p className="text-sm text-muted mt-1">{d.rationale}</p>
            {d.alternativesConsidered.length > 0 && (
              <p className="text-xs text-muted mt-1">
                Alternatives considered: {d.alternativesConsidered.join(", ")}
              </p>
            )}
            <Quote>{d.quote}</Quote>
          </div>
        ))}
      </Section>

      <Section title="Questions raised" count={questions.length}>
        {questions.map((q) => (
          <div key={q.id} className="bg-white rounded-lg p-3">
            <p className="text-sm">{q.question}</p>
            <Quote>{q.quote}</Quote>
          </div>
        ))}
      </Section>

      <Section title="Solutions attempted" count={solutions.length}>
        {solutions.map((s) => (
          <div key={s.id} className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium">{s.solution}</p>
            <p className="text-sm text-muted mt-1">{s.result}</p>
            <Quote>{s.quote}</Quote>
          </div>
        ))}
      </Section>

      <Section title="Outcomes" count={outcomes.length}>
        {outcomes.map((o) => (
          <div key={o.id} className="bg-white rounded-lg p-3">
            <p className="text-sm">{o.outcome}</p>
            <Quote>{o.quote}</Quote>
          </div>
        ))}
      </Section>

      <Section title="Open commitments" count={commitments.length}>
        {commitments.map((c) => (
          <div key={c.id} className="bg-white rounded-lg p-3">
            <p className="text-sm">
              {c.commitment}
              {c.owner && <span className="text-muted"> — {c.owner}</span>}
            </p>
            <Quote>{c.quote}</Quote>
          </div>
        ))}
      </Section>
    </Card>
  );
}
