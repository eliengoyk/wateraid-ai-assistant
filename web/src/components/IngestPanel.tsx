import { useRef, useState } from "react";
import { api, type IngestResponse } from "../api.js";
import { Card } from "./Card.js";
import { parseTranscriptFile, titleFromFilename } from "../lib/parseTranscriptFile.js";

export function IngestPanel({ onIngested }: { onIngested: (result: IngestResponse) => void }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleAnalyze() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.ingestTranscript(title, text);
      onIngested(result);
      setTitle("");
      setText("");
      setFileName(null);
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

  async function handleFileSelected(file: File) {
    setError(null);
    try {
      const raw = await file.text();
      setText(parseTranscriptFile(file.name, raw));
      setFileName(file.name);
      if (!title.trim()) setTitle(titleFromFilename(file.name));
    } catch (e: any) {
      setError(`Couldn't read file: ${e.message}`);
    }
  }

  function handleFileInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  }

  return (
    <Card>
      <h2 className="font-semibold text-lg mb-1">Ingest a transcript</h2>
      <p className="text-sm text-muted mb-4">Paste a meeting transcript, or upload a file, to extract decisions, questions, and follow-ups.</p>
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
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="w-full border border-dashed border-line rounded-lg px-3 py-3 text-sm text-muted text-center mb-3 cursor-pointer hover:bg-white/60"
      >
        {fileName ? `Loaded ${fileName} — click or drop to replace` : "Or click / drop a .txt, .md, .vtt, or .srt file"}
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.vtt,.srt"
          className="hidden"
          onChange={handleFileInputChange}
        />
      </div>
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
