# Decision Intelligence

Institutional memory for organizational decisions. Paste in meeting transcripts; the system extracts decisions, rationale, alternatives considered, questions raised, solutions attempted, outcomes, and open commitments — then lets you query across all of it ("Why did revenue peak in Q3?", "Has anyone hit this error before, and how did they fix it?"), surfaces similar past decisions or already-solved problems the moment a new transcript is ingested, and rolls up themes/decisions/open commitments across any set of meetings you select.

## Architecture

- `server/` — Express + TypeScript API. SQLite (`better-sqlite3`) for storage. Uses the Anthropic API to (1) extract structured decision data from raw transcript text, (2) find similar past decisions or already-solved problems when a new transcript is ingested, (3) answer natural-language queries by reasoning over the stored decisions/outcomes/solutions and citing evidence, and (4) cluster decisions/outcomes from a chosen set of transcripts into themes for a multi-meeting summary.
- `web/` — Vite + React + TypeScript + Tailwind. Single page: ingest a transcript (paste text, or upload/drop a `.txt`/`.md`/`.vtt`/`.srt` file — VTT/SRT cue numbers and timestamps are stripped client-side before extraction), browse ingested transcripts and their extracted analysis, ask questions and see evidence-backed answers, check off multiple transcripts to generate a cross-meeting summary.

### MVP simplification: no vector store

At demo scale (a handful of transcripts), "semantic search" is done by handing all stored decisions/outcomes directly to Claude and letting it reason over them and pick relevant evidence, rather than standing up an embeddings pipeline + vector DB. This keeps the system simple and is accurate at small scale. If the corpus grows large enough that the full decision set no longer fits in a prompt, swap this for real embeddings + a vector index (e.g. pgvector, sqlite-vec) — the extraction/storage layer doesn't need to change, only how `getAllDecisionsWithContext` results get filtered before being sent to the query prompt.

## Setup

Requires Node 18+.

```bash
cd server
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev             # http://localhost:3001
```

```bash
cd web
npm install
npm run dev              # http://localhost:5173, proxies /api to :3001
```

Open the web app, click **Load sample data** to seed three synthetic meeting transcripts, then try asking a question or browsing a transcript's extracted decisions.
