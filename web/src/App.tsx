import { useEffect, useState } from "react";
import {
  api,
  type TranscriptSummary,
  type TranscriptDetail,
  type IngestResponse,
  type SimilarPastMatch,
  type SummaryResponse,
} from "./api.js";
import { IngestPanel } from "./components/IngestPanel.js";
import { TranscriptList } from "./components/TranscriptList.js";
import { MeetingAnalysis } from "./components/MeetingAnalysis.js";
import { QueryPanel } from "./components/QueryPanel.js";
import { SimilarPast } from "./components/SimilarPast.js";
import { SummaryPanel } from "./components/SummaryPanel.js";

export default function App() {
  const [transcripts, setTranscripts] = useState<TranscriptSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<TranscriptDetail | null>(null);
  const [similarPast, setSimilarPast] = useState<SimilarPastMatch[]>([]);
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set());
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  function refreshTranscripts() {
    api.listTranscripts().then(setTranscripts).catch(() => {});
  }

  useEffect(() => {
    refreshTranscripts();
  }, []);

  useEffect(() => {
    if (selectedId == null) {
      setDetail(null);
      return;
    }
    api.getTranscript(selectedId).then(setDetail).catch(() => {});
  }, [selectedId]);

  function handleIngested(result: IngestResponse) {
    refreshTranscripts();
    setSimilarPast(result.similarPast);
    setSelectedId(result.transcriptId);
    setSummary(null);
  }

  function handleSelect(id: number) {
    setSimilarPast([]);
    setSelectedId(id);
  }

  function handleToggleChecked(id: number) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSummarize() {
    setSummarizing(true);
    setSummaryError(null);
    try {
      const result = await api.summarize(Array.from(checkedIds));
      setSummary(result);
    } catch (e: any) {
      setSummaryError(e.message);
    } finally {
      setSummarizing(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-line px-7 h-16 flex items-center justify-between bg-canvas">
        <div className="flex items-center gap-3">
          <span className="text-muted text-sm">org</span>
          <span className="font-semibold">Decision Intelligence</span>
        </div>
        <p className="text-sm text-muted">institutional memory, queryable</p>
      </header>

      <main className="max-w-6xl mx-auto px-7 py-10 grid grid-cols-[360px_1fr] gap-6">
        <div className="space-y-6">
          <IngestPanel onIngested={handleIngested} />
          <TranscriptList
            transcripts={transcripts}
            selectedId={selectedId}
            onSelect={handleSelect}
            checkedIds={checkedIds}
            onToggleChecked={handleToggleChecked}
            onSummarize={handleSummarize}
            summarizing={summarizing}
          />
          {summaryError && <p className="text-sm text-red-600">{summaryError}</p>}
        </div>

        <div className="space-y-6">
          <QueryPanel />
          {summary && <SummaryPanel summary={summary} onClose={() => setSummary(null)} />}
          {similarPast.length > 0 && <SimilarPast matches={similarPast} />}
          {detail && <MeetingAnalysis detail={detail} />}
        </div>
      </main>
    </div>
  );
}
