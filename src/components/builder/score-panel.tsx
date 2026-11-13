import { Check, ChevronDown, CircleAlert } from "lucide-react";
import type { CvScore } from "@/lib/scoring";

export function scoreVerdict(total: number): string {
  if (total >= 85) return "Ready to send";
  if (total >= 70) return "Nearly there";
  if (total >= 50) return "Needs some work";
  return "Just getting started";
}

/** The transparent score: a total, then every category with the reasons behind its points. */
export function ScorePanel({ score }: { score: CvScore }) {
  return (
    <div className="rounded-xl border-2 border-ink bg-paper">
      <div className="flex items-center gap-4 border-b-2 border-ink p-4 sm:p-5">
        <p className="font-display text-5xl font-extrabold tabular-nums leading-none">
          {score.total}
          <span className="text-xl font-bold text-ink-soft">/100</span>
        </p>
        <div>
          <p className="font-display text-xl font-bold">{scoreVerdict(score.total)}</p>
          <p className="text-sm text-ink-soft">Scored against the checklist below. Nothing is hidden.</p>
        </div>
      </div>
      <ul>
        {score.categories.map((category) => {
          const problems = category.findings.filter((finding) => !finding.ok).length;
          return (
            <li key={category.id} className="border-b border-line last:border-b-0">
              {/* Closed by default so the panel stays short; the arrow opens the reasons for one category. */}
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 sm:gap-3 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1 font-semibold">
                    {category.label}
                    {problems > 0 && (
                      <span className="ml-2 text-sm font-normal text-ink-soft">
                        {problems} to fix
                      </span>
                    )}
                  </span>
                  <span
                    className="h-2 w-14 shrink-0 overflow-hidden rounded-full bg-desk-deep sm:w-24"
                    role="img"
                    aria-label={`${category.score} out of ${category.max}`}
                  >
                    <span
                      className={`block h-full ${category.score >= category.max * 0.7 ? "bg-ok" : "bg-marker-deep"}`}
                      style={{ width: `${(category.score / category.max) * 100}%` }}
                    />
                  </span>
                  <span className="w-11 shrink-0 text-right text-sm tabular-nums text-ink-soft" aria-hidden="true">
                    {category.score}/{category.max}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-ink-soft transition-transform group-open:rotate-180"
                  />
                </summary>
                <ul className="space-y-1.5 px-4 pb-4 text-[0.95rem] sm:px-5">
                  {category.findings.map((finding) => (
                    <li key={finding.text} className="flex gap-2">
                      {finding.ok ? (
                        <Check size={18} className="mt-0.5 shrink-0 text-ok" aria-label="Good:" />
                      ) : (
                        <CircleAlert size={18} className="mt-0.5 shrink-0 text-pen" aria-label="To fix:" />
                      )}
                      <span className={finding.ok ? "text-ink-soft" : ""}>{finding.text}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
