import { useState } from "react";
import { api, type QueryAnswer } from "../api.js";
import { Card, Quote } from "./Card.js";

export function QueryPanel() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<QueryAnswer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAsk() {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.query(question);
      setResult(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="font-semibold text-lg mb-1">Ask about past decisions</h2>
      <p className="text-sm text-muted mb-4">e.g. "Why did revenue peak in Q3?" or "Has anyone hit this deploy timeout error before, and how did they fix it?"</p>
      <div className="flex gap-2 mb-4">
        <input
          className="flex-1 bg-white border border-line rounded-lg px-3 py-2 text-sm"
          placeholder="Ask a question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
        />
        <button
          onClick={handleAsk}
          disabled={loading || !question.trim()}
          className="bg-ink text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-40"
        >
          {loading ? "Thinking…" : "Ask"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      {result && (
        <div className="bg-white rounded-lg p-4">
          <p className="text-sm">{result.answer}</p>
          {result.evidence.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-xs uppercase tracking-wide text-muted">Evidence</p>
              {result.evidence.map((e, i) => (
                <div key={i} className="text-sm">
                  <span className="text-xs text-accent font-medium mr-1">[{e.sourceType}]</span>
                  {e.label}
                  <Quote>{e.quote}</Quote>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
