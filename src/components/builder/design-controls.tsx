"use client";

import { useId } from "react";
import { templates } from "@/components/templates/registry";
import { PAGE_SIZES } from "@/lib/cv/page";
import type { CvFont, CvFontSize, CvLineHeight, CvPageSize, CvSettings, CvSpacing } from "@/lib/cv/schema";
import { cn } from "@/lib/utils";

interface Swatch {
  value: string;
  name: string;
}

/** Colours for headings, rules and panels. Muted, so they suit any employer. */
export const accentColours: Swatch[] = [
  { value: "#1d3f72", name: "Navy" },
  { value: "#27364a", name: "Slate" },
  { value: "#1c1c1c", name: "Black" },
  { value: "#3f444b", name: "Charcoal" },
  { value: "#5f6772", name: "Grey" },
  { value: "#736b60", name: "Stone" },
  { value: "#8c6d48", name: "Light brown" },
  { value: "#5c4030", name: "Brown" },
  { value: "#0f5c5c", name: "Teal" },
  { value: "#14614a", name: "Green" },
  { value: "#8a2c2c", name: "Brick" },
  { value: "#5a3e7a", name: "Plum" },
];

/** Colours for the body text. All dark enough to print and scan cleanly. */
export const textColours: Swatch[] = [
  { value: "#1c2430", name: "Soft black" },
  { value: "#000000", name: "Black" },
  { value: "#3a3f47", name: "Dark grey" },
  { value: "#3b2f26", name: "Dark brown" },
  { value: "#14213d", name: "Ink blue" },
];

const fonts: { value: CvFont; label: string }[] = [
  { value: "sans", label: "Arial (clean)" },
  { value: "humanist", label: "Calibri (friendly)" },
  { value: "verdana", label: "Verdana (wide)" },
  { value: "serif", label: "Georgia (traditional)" },
  { value: "times", label: "Times New Roman (classic)" },
  { value: "garamond", label: "Garamond (elegant)" },
];

const sizes: { value: CvFontSize; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
];

const spacings: { value: CvSpacing; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "normal", label: "Normal" },
  { value: "relaxed", label: "Relaxed" },
  { value: "spacious", label: "Extra space" },
];

const lineHeights: { value: CvLineHeight; label: string }[] = [
  { value: "tight", label: "Tight" },
  { value: "normal", label: "Normal" },
  { value: "relaxed", label: "Relaxed" },
  { value: "loose", label: "Extra loose" },
];

const pageSizes = (Object.keys(PAGE_SIZES) as CvPageSize[]).map((value) => ({ value, label: PAGE_SIZES[value].label }));

const labelClass = "mb-1 block text-xs font-semibold text-ink-soft";

interface ControlProps {
  label: string;
  value: string;
  onValue: (value: string) => void;
  /** Compact controls drop the label line to leave more room for the page. */
  compact: boolean;
}

function MiniSelect({
  label,
  value,
  options,
  onValue,
  compact,
  prefix,
}: ControlProps & { options: { value: string; label: string }[]; prefix?: string }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={compact ? "sr-only" : labelClass}>
        {label}
      </label>
      <select
        id={id}
        title={label}
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className={cn(
          compact ? "max-w-[9.5rem]" : "max-w-full",
          "h-8 rounded-md border-2 border-line bg-paper px-1.5 text-sm text-ink hover:border-ink-soft focus:border-ink",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {compact && prefix ? `${prefix}: ${option.label}` : option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SwatchRow({ label, value, swatches, onValue, compact }: ControlProps & { swatches: Swatch[] }) {
  return (
    <fieldset className={cn("min-w-0", compact && "order-last")}>
      <legend className={compact ? "float-left mr-2 text-xs font-semibold leading-8 text-ink-soft" : labelClass}>
        {label}
      </legend>
      <div className="flex min-h-8 flex-wrap items-center gap-1.5">
        {swatches.map((swatch) => {
          const selected = value.toLowerCase() === swatch.value;
          return (
            <button
              key={swatch.value}
              type="button"
              aria-label={`${label}: ${swatch.name}`}
              aria-pressed={selected}
              title={swatch.name}
              onClick={() => onValue(swatch.value)}
              className={cn(
                compact ? "h-5 w-5" : "h-6 w-6",
                "rounded-full border-2 border-paper outline outline-2",
                selected ? "outline-ink" : "outline-transparent hover:outline-ink-soft",
              )}
              style={{ backgroundColor: swatch.value }}
            />
          );
        })}
        <input
          type="color"
          value={value}
          onChange={(event) => onValue(event.target.value)}
          aria-label={`${label}: choose your own`}
          title="Choose your own"
          className="h-7 w-8 cursor-pointer rounded border border-line bg-paper"
        />
      </div>
    </fieldset>
  );
}

interface DesignControlsProps {
  settings: CvSettings;
  onChange: (change: Partial<CvSettings>) => void;
  /** The review step has template thumbnails of its own. */
  showTemplate?: boolean;
  compact?: boolean;
  className?: string;
}

/** Template, font, text size, spacing and colours for the CV. */
export function DesignControls({
  settings,
  onChange,
  showTemplate = true,
  compact = false,
  className,
}: DesignControlsProps) {
  return (
    <div
      role="group"
      aria-label="CV design"
      className={cn("flex flex-wrap gap-y-2", compact ? "items-center gap-x-2" : "items-start gap-x-3", className)}
    >
      {showTemplate && (
        <MiniSelect
          compact={compact}
          label="Template"
          value={settings.templateId}
          options={templates.map((template) => ({ value: template.id, label: template.name }))}
          onValue={(templateId) => onChange({ templateId })}
        />
      )}
      <MiniSelect
        compact={compact}
        label="Font"
        value={settings.font}
        options={fonts}
        onValue={(font) => onChange({ font: font as CvFont })}
      />
      <MiniSelect
        compact={compact}
        prefix="Size"
        label="Text size"
        value={settings.fontSize}
        options={sizes}
        onValue={(fontSize) => onChange({ fontSize: fontSize as CvFontSize })}
      />
      <MiniSelect
        compact={compact}
        prefix="Page"
        label="Page size"
        value={settings.pageSize}
        options={pageSizes}
        onValue={(pageSize) => onChange({ pageSize: pageSize as CvPageSize })}
      />
      <MiniSelect
        compact={compact}
        prefix="Lines"
        label="Line spacing"
        value={settings.lineHeight}
        options={lineHeights}
        onValue={(lineHeight) => onChange({ lineHeight: lineHeight as CvLineHeight })}
      />
      <MiniSelect
        compact={compact}
        prefix="Spacing"
        label="Section spacing"
        value={settings.spacing}
        options={spacings}
        onValue={(spacing) => onChange({ spacing: spacing as CvSpacing })}
      />
      <SwatchRow
        compact={compact}
        label="Colour"
        value={settings.accent}
        swatches={accentColours}
        onValue={(accent) => onChange({ accent })}
      />
      <SwatchRow
        compact={compact}
        label="Text colour"
        value={settings.textColor}
        swatches={textColours}
        onValue={(textColor) => onChange({ textColor })}
      />
    </div>
  );
}
