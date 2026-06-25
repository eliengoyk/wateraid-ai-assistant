import type { SimilarPastMatch } from "../api.js";
import { Card } from "./Card.js";

export function SimilarPast({ matches }: { matches: SimilarPastMatch[] }) {
  if (matches.length === 0) return null;
  return (
    <Card className="border border-line">
      <h2 className="font-semibold text-lg mb-1">We've faced this before</h2>
      <p className="text-sm text-muted mb-3">Similar past discussions surfaced from this transcript's decisions.</p>
      <div className="space-y-3">
        {matches.map((m, i) => (
          <div key={i} className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium">{m.pastDecision}</p>
            <p className="text-sm text-muted mt-1">{m.whyItMatches}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
