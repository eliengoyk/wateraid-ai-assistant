import type { TranscriptSummary } from "../api.js";
import { Card } from "./Card.js";

export function TranscriptList({
  transcripts,
  selectedId,
  onSelect,
  checkedIds,
  onToggleChecked,
  onSummarize,
  summarizing,
}: {
  transcripts: TranscriptSummary[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  checkedIds: Set<number>;
  onToggleChecked: (id: number) => void;
  onSummarize: () => void;
  summarizing: boolean;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-lg">Transcripts</h2>
        {checkedIds.size > 0 && (
          <button
            onClick={onSummarize}
            disabled={summarizing}
            className="bg-ink text-white text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            {summarizing ? "Summarizing…" : `Summarize (${checkedIds.size})`}
          </button>
        )}
      </div>
      {transcripts.length === 0 && <p className="text-sm text-muted">None ingested yet.</p>}
      <ul className="space-y-1">
        {transcripts.map((t) => (
          <li key={t.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={checkedIds.has(t.id)}
              onChange={() => onToggleChecked(t.id)}
              className="shrink-0"
            />
            <button
              onClick={() => onSelect(t.id)}
              className={`flex-1 text-left px-3 py-2 rounded-lg text-sm flex justify-between items-center ${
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
