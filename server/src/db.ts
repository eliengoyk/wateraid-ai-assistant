import Database from "better-sqlite3";
import type { ExtractedTranscript } from "./types.js";

const dbPath = process.env.DB_PATH ?? "./data.db";
export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS transcripts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS decisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transcript_id INTEGER NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    decision TEXT NOT NULL,
    rationale TEXT NOT NULL,
    alternatives_considered TEXT NOT NULL,
    data_referenced TEXT NOT NULL,
    quote TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transcript_id INTEGER NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    quote TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS solutions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transcript_id INTEGER NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    solution TEXT NOT NULL,
    result TEXT NOT NULL,
    quote TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS outcomes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transcript_id INTEGER NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    outcome TEXT NOT NULL,
    quote TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS commitments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transcript_id INTEGER NOT NULL REFERENCES transcripts(id) ON DELETE CASCADE,
    commitment TEXT NOT NULL,
    owner TEXT,
    quote TEXT NOT NULL
  );
`);

export function insertTranscript(title: string, rawText: string, extracted: ExtractedTranscript) {
  const insert = db.transaction(() => {
    const { lastInsertRowid: transcriptId } = db
      .prepare("INSERT INTO transcripts (title, raw_text) VALUES (?, ?)")
      .run(title, rawText);

    const insertDecision = db.prepare(
      `INSERT INTO decisions (transcript_id, decision, rationale, alternatives_considered, data_referenced, quote)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const d of extracted.decisions) {
      insertDecision.run(
        transcriptId,
        d.decision,
        d.rationale,
        JSON.stringify(d.alternativesConsidered),
        JSON.stringify(d.dataReferenced),
        d.quote
      );
    }

    const insertQuestion = db.prepare(
      "INSERT INTO questions (transcript_id, question, quote) VALUES (?, ?, ?)"
    );
    for (const q of extracted.questionsRaised) {
      insertQuestion.run(transcriptId, q.question, q.quote);
    }

    const insertSolution = db.prepare(
      "INSERT INTO solutions (transcript_id, solution, result, quote) VALUES (?, ?, ?, ?)"
    );
    for (const s of extracted.solutionsAttempted) {
      insertSolution.run(transcriptId, s.solution, s.result, s.quote);
    }

    const insertOutcome = db.prepare(
      "INSERT INTO outcomes (transcript_id, outcome, quote) VALUES (?, ?, ?)"
    );
    for (const o of extracted.outcomesStated) {
      insertOutcome.run(transcriptId, o.outcome, o.quote);
    }

    const insertCommitment = db.prepare(
      "INSERT INTO commitments (transcript_id, commitment, owner, quote) VALUES (?, ?, ?, ?)"
    );
    for (const c of extracted.openCommitments) {
      insertCommitment.run(transcriptId, c.commitment, c.owner, c.quote);
    }

    return transcriptId as number;
  });

  return insert();
}

export function listTranscripts() {
  return db
    .prepare(
      `SELECT t.id, t.title, t.created_at,
              (SELECT COUNT(*) FROM decisions d WHERE d.transcript_id = t.id) AS decision_count
       FROM transcripts t
       ORDER BY t.created_at DESC`
    )
    .all();
}

export function getTranscriptDetail(id: number) {
  const transcript = db.prepare("SELECT * FROM transcripts WHERE id = ?").get(id) as
    | { id: number; title: string; raw_text: string; created_at: string }
    | undefined;
  if (!transcript) return null;

  const decisions = (
    db.prepare("SELECT * FROM decisions WHERE transcript_id = ?").all(id) as any[]
  ).map((d) => ({
    ...d,
    alternativesConsidered: JSON.parse(d.alternatives_considered),
    dataReferenced: JSON.parse(d.data_referenced),
  }));
  const questions = db.prepare("SELECT * FROM questions WHERE transcript_id = ?").all(id);
  const solutions = db.prepare("SELECT * FROM solutions WHERE transcript_id = ?").all(id);
  const outcomes = db.prepare("SELECT * FROM outcomes WHERE transcript_id = ?").all(id);
  const commitments = db.prepare("SELECT * FROM commitments WHERE transcript_id = ?").all(id);

  return { transcript, decisions, questions, solutions, outcomes, commitments };
}

export function getAllDecisionsWithContext() {
  return db
    .prepare(
      `SELECT d.id, d.decision, d.rationale, d.alternatives_considered, d.data_referenced, d.quote,
              t.id AS transcript_id, t.title AS transcript_title
       FROM decisions d JOIN transcripts t ON t.id = d.transcript_id`
    )
    .all();
}

export function getAllOutcomesWithContext() {
  return db
    .prepare(
      `SELECT o.id, o.outcome, o.quote, t.id AS transcript_id, t.title AS transcript_title
       FROM outcomes o JOIN transcripts t ON t.id = o.transcript_id`
    )
    .all();
}

export function getAllSolutionsWithContext() {
  return db
    .prepare(
      `SELECT s.id, s.solution, s.result, s.quote, t.id AS transcript_id, t.title AS transcript_title
       FROM solutions s JOIN transcripts t ON t.id = s.transcript_id`
    )
    .all();
}

export function countTranscripts(): number {
  const row = db.prepare("SELECT COUNT(*) AS n FROM transcripts").get() as { n: number };
  return row.n;
}

export function getTranscriptsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(`SELECT id, title, created_at FROM transcripts WHERE id IN (${placeholders})`)
    .all(...ids) as { id: number; title: string; created_at: string }[];
}

export function getDecisionsForTranscripts(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT d.id, d.decision, d.rationale, d.quote, t.id AS transcript_id, t.title AS transcript_title
       FROM decisions d JOIN transcripts t ON t.id = d.transcript_id
       WHERE d.transcript_id IN (${placeholders})`
    )
    .all(...ids) as {
    id: number;
    decision: string;
    rationale: string;
    quote: string;
    transcript_id: number;
    transcript_title: string;
  }[];
}

export function getOutcomesForTranscripts(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT o.id, o.outcome, o.quote, t.id AS transcript_id, t.title AS transcript_title
       FROM outcomes o JOIN transcripts t ON t.id = o.transcript_id
       WHERE o.transcript_id IN (${placeholders})`
    )
    .all(...ids) as {
    id: number;
    outcome: string;
    quote: string;
    transcript_id: number;
    transcript_title: string;
  }[];
}

export function getCommitmentsForTranscripts(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT c.id, c.commitment, c.owner, c.quote, t.id AS transcript_id, t.title AS transcript_title
       FROM commitments c JOIN transcripts t ON t.id = c.transcript_id
       WHERE c.transcript_id IN (${placeholders})`
    )
    .all(...ids) as {
    id: number;
    commitment: string;
    owner: string | null;
    quote: string;
    transcript_id: number;
    transcript_title: string;
  }[];
}
