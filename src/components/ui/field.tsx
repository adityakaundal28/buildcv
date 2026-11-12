import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-lg border-2 border-line bg-paper px-3 py-2 text-ink placeholder:text-ink-soft/60 hover:border-ink-soft focus:border-ink focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-marker";

interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
}

function FieldShell({
  label,
  hint,
  className,
  id,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[0.95rem] font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}

type InputProps = FieldProps & Omit<ComponentProps<"input">, "className" | "onChange" | "value"> & {
  value: string;
  onValue: (value: string) => void;
};

export function TextField({ label, hint, className, value, onValue, ...props }: InputProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} className={className} id={id}>
      <input
        id={id}
        className={control}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

type AreaProps = FieldProps & Omit<ComponentProps<"textarea">, "className" | "onChange" | "value"> & {
  value: string;
  onValue: (value: string) => void;
};

export function TextAreaField({ label, hint, className, value, onValue, rows = 4, ...props }: AreaProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} className={className} id={id}>
      <textarea
        id={id}
        rows={rows}
        className={cn(control, "resize-y")}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

type SelectProps = FieldProps & {
  value: string;
  onValue: (value: string) => void;
  options: { value: string; label: string }[];
};

export function SelectField({ label, hint, className, value, onValue, options }: SelectProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} className={className} id={id}>
      <select id={id} className={control} value={value} onChange={(event) => onValue(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export const controlClass = control;
