import type { SummaryResponse } from "../api.js";
import { Card, Quote } from "./Card.js";

export function SummaryPanel({ summary, onClose }: { summary: SummaryResponse; onClose: () => void }) {
  const titleById = new Map(summary.transcripts.map((t) => [t.id, t.title]));

  return (
    <Card className="border border-line">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-semibold text-lg">Summary across {summary.transcripts.length} meetings</h2>
        <button onClick={onClose} className="text-xs text-muted hover:text-ink">
          Close
        </button>
      </div>
      <p className="text-sm text-muted mb-4">{summary.transcripts.map((t) => t.title).join(", ")}</p>

      {summary.themes.length > 0 && (
        <div className="mb-5">
          <h3 className="font-medium text-sm uppercase tracking-wide text-muted mb-2">Themes</h3>
          <div className="space-y-3">
            {summary.themes.map((theme, i) => (
              <div key={i} className="bg-white rounded-lg p-3">
                <p className="font-medium text-sm">{theme.theme}</p>
                <p className="text-sm text-muted mt-1">{theme.description}</p>
                <p className="text-xs text-muted mt-2">
                  {theme.transcriptIds.map((id) => titleById.get(id) ?? `#${id}`).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5">
        <h3 className="font-medium text-sm uppercase tracking-wide text-muted mb-2">
          Decisions made ({summary.decisions.length})
        </h3>
        <div className="space-y-3">
          {summary.decisions.map((d) => (
            <div key={d.id} className="bg-white rounded-lg p-3">
              <p className="text-sm font-medium">{d.decision}</p>
              <p className="text-xs text-muted mt-1">{d.transcript_title}</p>
              <Quote>{d.quote}</Quote>
            </div>
          ))}
        </div>
      </div>

      {summary.commitments.length > 0 && (
        <div>
          <h3 className="font-medium text-sm uppercase tracking-wide text-muted mb-2">
            Open commitments outstanding ({summary.commitments.length})
          </h3>
          <div className="space-y-3">
            {summary.commitments.map((c) => (
              <div key={c.id} className="bg-white rounded-lg p-3">
                <p className="text-sm">
                  {c.commitment}
                  {c.owner && <span className="text-muted"> — {c.owner}</span>}
                </p>
                <p className="text-xs text-muted mt-1">{c.transcript_title}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
