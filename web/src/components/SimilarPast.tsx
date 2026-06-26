import type { SimilarPastMatch } from "../api.js";
import { Card } from "./Card.js";

export function SimilarPast({ matches }: { matches: SimilarPastMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <Card className="border border-line">
      <h2 className="font-semibold text-lg mb-1">We've faced this before</h2>
      <p className="text-sm text-muted mb-3">Similar past decisions, or solutions that already fixed a problem raised in this transcript.</p>
      <div className="space-y-3">
        {matches.map((m, i) => (
          <div key={i} className="bg-white rounded-lg p-3">
            <span className="text-xs text-accent font-medium mr-1">
              [{m.sourceType === "solution" ? "fixed before" : "decision"}]
            </span>
            <p className="text-sm font-medium inline">{m.pastItem}</p>
            <p className="text-sm text-muted mt-1">{m.whyItMatches}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
