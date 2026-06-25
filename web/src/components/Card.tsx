import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-card rounded-xl p-6 ${className}`}>{children}</div>;
}

export function Quote({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm text-muted italic border-l-2 border-line pl-3 mt-2">
      &ldquo;{children}&rdquo;
    </p>
  );
}
