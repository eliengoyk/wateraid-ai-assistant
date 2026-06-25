import type { TranscriptSummary } from "../api.js";
import { Card } from "./Card.js";

export function TranscriptList({
  transcripts,
  selectedId,
  onSelect,
}: {
  transcripts: TranscriptSummary[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  return (
    <Card>
      <h2 className="font-semibold text-lg mb-3">Transcripts</h2>
      {transcripts.length === 0 && <p className="text-sm text-muted">None ingested yet.</p>}
      <ul className="space-y-1">
        {transcripts.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => onSelect(t.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm flex justify-between items-center ${
                selectedId === t.id ? "bg-white border border-line" : "hover:bg-white/60"
              }`}
            >
              <span className="truncate">{t.title}</span>
              <span className="text-muted text-xs shrink-0 ml-2">{t.decision_count} decisions</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
