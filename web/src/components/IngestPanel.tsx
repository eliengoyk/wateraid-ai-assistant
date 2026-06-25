import { useState } from "react";
import { api, type IngestResponse } from "../api.js";
import { Card } from "./Card.js";

export function IngestPanel({ onIngested }: { onIngested: (result: IngestResponse) => void }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.ingestTranscript(title, text);
      onIngested(result);
      setTitle("");
      setText("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSeed() {
    setSeeding(true);
    setError(null);
    try {
      await api.seed();
      window.location.reload();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <Card>
      <h2 className="font-semibold text-lg mb-1">Ingest a transcript</h2>
      <p className="text-sm text-muted mb-4">Paste a meeting transcript to extract decisions, questions, and follow-ups.</p>
      <input
        className="w-full bg-white border border-line rounded-lg px-3 py-2 text-sm mb-3"
        placeholder="Meeting title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="w-full bg-white border border-line rounded-lg px-3 py-2 text-sm h-40 mb-3"
        placeholder="Paste transcript text..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={handleAnalyze}
          disabled={loading || !text.trim()}
          className="bg-ink text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-40"
        >
          {loading ? "Analyzing…" : "Analyze Transcript"}
        </button>
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="bg-white border border-line text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-40"
        >
          {seeding ? "Loading…" : "Load sample data"}
        </button>
      </div>
    </Card>
  );
}
