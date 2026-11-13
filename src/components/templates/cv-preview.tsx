"use client";

import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";
import { pageSpec, type PageSpec } from "@/lib/cv/page";
import { CvSheet } from "./cv-sheet";
import { getTemplate } from "./registry";

/*
  All pagination maths is in sheet units: 794 units is the width of an A4
  page (other sizes scale from that), whatever size the preview is drawn at.
*/
/** Blank margin kept at the top of continuation pages and the foot of every page. */
const PAGE_MARGIN = 44;
const MAX_PAGES = 8;
/** The widest the page is drawn in full view, where there is room for more than its true size. */
const FULL_VIEW_WIDTH = 1100;
/** An entry is moved to the next page whole unless it is taller than this. */

interface Block {
  top: number;
  bottom: number;
  isTitle: boolean;
}

function hasOwnText(element: Element): boolean {
  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
  }
  return false;
}

/**
 * The vertical space an element's content takes. For text this is the text itself,
 * not its box: a heading stretched down the side of a section is only one line tall.
 */
function extentOf(element: Element): { top: number; bottom: number; height: number } {
  if (!hasOwnText(element)) return element.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

/** The pieces that must not be cut by a page edge: lines of text, photos and short entries. */
function readBlocks(sheet: HTMLElement, spec: PageSpec): Block[] {
  const frame = sheet.getBoundingClientRect();
  if (!frame.width || !frame.height) return [];
  const scale = spec.width / frame.width;
  const keepLimit = spec.height * 0.5;
  const blocks: Block[] = [];
  for (const element of sheet.querySelectorAll("*")) {
    const rect = extentOf(element);
    if (!rect.height) continue;
    const top = (rect.top - frame.top) * scale;
    const bottom = (rect.bottom - frame.top) * scale;
    const keepTogether = element.classList.contains("cv-entry") && bottom - top < keepLimit;
    if (keepTogether || element.tagName === "IMG" || hasOwnText(element)) {
      blocks.push({ top, bottom, isTitle: element.classList.contains("cv-section-title") });
    }
  }
  return blocks;
}

/** Where each page starts, measured down the unbroken sheet. Always begins with 0. */
function paginate(sheet: HTMLElement, spec: PageSpec): number[] {
  const blocks = readBlocks(sheet, spec);
  const contentEnd = blocks.reduce((end, block) => Math.max(end, block.bottom), 0);
  const starts = [0];

  while (starts.length < MAX_PAGES) {
    const start = starts[starts.length - 1];
    const limit = start + spec.height - PAGE_MARGIN - (start === 0 ? 0 : PAGE_MARGIN);
    if (contentEnd <= limit) break;

    // Pull the break up until it sits between blocks, and never straight after a section heading.
    let cut = limit;
    for (let moved = true; moved;) {
      moved = false;
      for (const [index, block] of blocks.entries()) {
        const straddles = block.top < cut - 0.5 && block.bottom > cut + 0.5;
        const next = blocks.slice(index + 1).find((other) => other.top >= block.bottom - 0.5);
        const strandedTitle =
          block.isTitle && block.bottom <= cut + 0.5 && block.top > start && (!next || next.top >= cut - 0.5);
        if ((straddles || strandedTitle) && block.top < cut) {
          cut = block.top;
          moved = true;
        }
      }
    }
    // One block taller than a page: nothing sensible to move, so cut at the page edge.
    starts.push(cut > start + 1 ? cut : limit);
  }
  return starts;
}

/** Hides everything on the sheet that belongs to another page. Backgrounds of columns that span pages stay. */
function showSlice(sheet: HTMLElement, start: number, end: number, spec: PageSpec) {
  const frame = sheet.getBoundingClientRect();
  if (!frame.width || !frame.height) return;
  const scale = spec.width / frame.width;
  for (const element of sheet.querySelectorAll<HTMLElement>("*")) {
    const rect = extentOf(element);
    const top = (rect.top - frame.top) * scale;
    const bottom = (rect.bottom - frame.top) * scale;
    const outside = rect.height > 0 && (bottom <= start + 0.5 || top >= end - 0.5);
    element.style.visibility = outside ? "hidden" : "";
  }
}

function sameStarts(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((value, index) => Math.abs(value - b[index]) < 0.5);
}

interface CvPreviewProps {
  cv: CvDocument;
  settings: Pick<CvSettings, "templateId"> & Partial<CvSettings>;
  /** Design controls shown above the page. */
  children?: ReactNode;
  /** Extra buttons shown beside the page and zoom buttons, such as a shortcut to the editor. */
  actions?: ReactNode;
}

/**
 * The live preview. One A4 page is sized to fit the space on screen, so the
 * whole page is visible without scrolling; text that runs past the foot of
 * the page moves to a second page, reached with the page buttons.
 */
export function CvPreview({ cv, settings, children, actions }: CvPreviewProps) {
  const [starts, setStarts] = useState<number[]>([0]);
  const [page, setPage] = useState(0);
  // Open at the full width of the panel so the text is readable. Shrinking the whole page to fit the
  // screen height leaves the page about 400px wide and the text about 5px tall, which looks blurry.
  const [fit, setFit] = useState(false);
  const [fullView, setFullView] = useState(false);
  const [, setLayoutVersion] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef<HTMLDivElement>(null);
  const firstPageRef = useRef<HTMLDivElement>(null);

  const spec = pageSpec(settings.pageSize);
  const pageCount = starts.length;
  const current = Math.min(page, pageCount - 1);
  const singleColumn = getTemplate(settings.templateId).columns === 1;

  // Size the page to the space that is actually on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let frame = 0;
    let timer = 0;
    let lastWidth = 0;

    const update = () => {
      frame = 0;
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const visibleHeight = Math.min(rect.height, window.innerHeight - rect.top) - 14;
      const byHeight = (Math.max(visibleHeight, 240) * spec.width) / spec.height;
      const widest = fullView ? FULL_VIEW_WIDTH : spec.width;
      const width = Math.floor(Math.min(stage.clientWidth, widest, fit ? byHeight : Infinity));
      if (width === lastWidth) return;
      lastWidth = width;
      stage.style.setProperty("--page-w", `${width}px`);
      // Text can wrap differently at a new size, so re-check the page breaks once resizing settles.
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLayoutVersion((version) => version + 1), 150);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    schedule();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [fit, fullView, spec.width, spec.height]);

  // Full view covers the whole window: Escape closes it and the page behind stops scrolling.
  useEffect(() => {
    if (!fullView) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullView(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullView]);

  // After every render: work out the page breaks from the laid-out sheet, then show this page's share of it.
  // No dependency list on purpose: any change to the CV, its settings or the page size can move the breaks,
  // and the state update below only happens when they really have moved.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const measured = (current === 0 ? shownRef : firstPageRef).current?.querySelector<HTMLElement>(".cv-sheet");
    if (!measured) return;
    const next = paginate(measured, spec);
    if (!sameStarts(next, starts)) {
      setStarts(next);
      return;
    }
    const shown = shownRef.current?.querySelector<HTMLElement>(".cv-sheet");
    if (shown) showSlice(shown, starts[current], starts[current + 1] ?? Infinity, spec);
  });

  const shift = current === 0 ? 0 : starts[current] - PAGE_MARGIN;
  const pageStyle = {
    width: "var(--page-w, 100%)",
    aspectRatio: `${spec.width} / ${spec.height}`,
    containerType: "inline-size",
    "--cv-pages": pageCount,
  } as CSSProperties;
  const iconButton =
    "rounded-md border-2 border-line bg-paper p-1 text-ink hover:border-ink-soft disabled:pointer-events-none disabled:opacity-40";

  const view = (
    <div
      className={
        fullView ? "fixed inset-0 z-[60] flex flex-col bg-desk-deep p-4" : "flex min-h-0 flex-1 flex-col"
      }
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 pb-3 text-sm">
        {children}
        <div className="ml-auto flex items-center gap-2">
          {actions}
          {pageCount > 1 && (
            <>
              <button
                type="button"
                className={iconButton}
                onClick={() => setPage(current - 1)}
                disabled={current === 0}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <span role="status" className="whitespace-nowrap font-semibold tabular-nums">
                <span className="sr-only">Page </span>
                {current + 1}
                <span aria-hidden="true"> / </span>
                <span className="sr-only"> of </span>
                {pageCount}
              </span>
              <button
                type="button"
                className={iconButton}
                onClick={() => setPage(current + 1)}
                disabled={current === pageCount - 1}
                aria-label="Next page"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setFit(!fit)}
            aria-pressed={!fit}
            title={fit ? "Zoom in" : "Fit the whole page on screen"}
            className="inline-flex h-8 items-center rounded-md border-2 border-line bg-paper px-1.5 text-ink hover:border-ink-soft"
          >
            {fit ? <ZoomIn size={16} aria-hidden="true" /> : <ZoomOut size={16} aria-hidden="true" />}
            <span className="sr-only">{fit ? "Zoom in" : "Fit page"}</span>
          </button>
          <button
            type="button"
            onClick={() => setFullView(!fullView)}
            aria-pressed={fullView}
            title={fullView ? "Close full view (Esc)" : "Full view"}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border-2 border-line bg-paper px-1.5 font-semibold text-ink hover:border-ink-soft"
          >
            {fullView ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
            <span>{fullView ? "Close" : "Full view"}</span>
          </button>
        </div>
      </div>

      <div ref={stageRef} className="min-h-0 flex-1 overflow-auto">
        <div className="relative mx-auto overflow-hidden bg-white shadow-sheet-sm" style={pageStyle}>
          {current > 0 && (
            // An unshifted copy of the sheet, kept only so the page breaks can still be measured.
            <div
              ref={firstPageRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute inset-x-0 top-0"
            >
              <CvSheet cv={cv} settings={settings} flow />
            </div>
          )}
          <div
            ref={shownRef}
            style={shift ? { transform: `translateY(calc(100cqw / ${spec.width} * ${-shift}))` } : undefined}
          >
            <CvSheet cv={cv} settings={settings} flow />
          </div>
          {current > 0 && singleColumn && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bg-white"
              style={{ height: `calc(100cqw / ${spec.width} * ${PAGE_MARGIN})` }}
            />
          )}
        </div>
      </div>
    </div>
  );

  // The preview panel is sticky, which traps a fixed overlay inside its own stacking context and lets the
  // builder's step bar paint over it. Full view is therefore drawn directly in <body>.
  return fullView ? createPortal(view, document.body) : view;
}
