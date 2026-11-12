import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "quiet";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-marker text-on-marker hover:bg-marker-deep border-2 border-ink shadow-[3px_3px_0_var(--ink)]",
  secondary: "bg-paper text-ink border-2 border-ink hover:bg-desk",
  quiet: "text-ink underline underline-offset-4 decoration-2 hover:decoration-marker-deep",
};

const sizes: Record<Size, string> = {
  md: "px-4 py-2 text-[0.95rem]",
  lg: "px-6 py-3.5 text-[1.05rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string): string {
  return cn(base, variants[variant], variant === "quiet" ? "" : sizes[size], className);
}

interface StyleProps {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & StyleProps) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
