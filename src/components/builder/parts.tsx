import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StepHeading({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-ink-soft">{intro}</p>
    </div>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-ink-soft px-3 py-2 text-[0.95rem] font-semibold hover:border-ink hover:bg-paper"
    >
      <Plus size={16} aria-hidden="true" />
      {children}
    </button>
  );
}

export function RemoveButton({ onClick, label, className }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn("shrink-0 rounded p-2 text-ink-soft hover:bg-desk hover:text-pen", className)}
    >
      <Trash2 size={17} aria-hidden="true" />
    </button>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-line bg-paper p-4 sm:p-5", className)}>{children}</div>;
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 mt-9 text-xl font-bold first:mt-0">{children}</h2>;
}

/** Replaces the item at `index` with a patched copy. */
export function patchAt<T>(items: T[], index: number, patch: Partial<T>): T[] {
  return items.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

export function removeAt<T>(items: T[], index: number): T[] {
  return items.filter((_, i) => i !== index);
}
