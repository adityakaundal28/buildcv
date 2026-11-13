"use client";

import { ArrowRight, Eye, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CvPreview } from "@/components/templates/cv-preview";
import { Button } from "@/components/ui/button";
import { BuilderProvider, useBuilder, type SaveState } from "@/lib/builder/store";
import { emptyDraft } from "@/lib/builder/storage";
import { cn } from "@/lib/utils";
import { DesignControls } from "./design-controls";
import { AiAssist } from "./ai-assist";
import { StepHeading } from "./parts";
import { DetailsStep } from "./steps/details-step";
import { ExperienceStep } from "./steps/experience-step";
import { MoreStep } from "./steps/more-step";
import { ProfileStep } from "./steps/profile-step";
import { ReviewStep } from "./steps/review-step";
import { TemplatePicker } from "./template-picker";

function TemplateStep() {
  return (
    <div>
      <StepHeading
        title="Choose a template"
        intro="Pick the one you like the look of. You can change it at any step and nothing you have typed is lost."
      />
      <TemplatePicker />
    </div>
  );
}

const steps = [
  { label: "Template", component: TemplateStep },
  { label: "Details", component: DetailsStep },
  { label: "Profile", component: ProfileStep },
  { label: "Experience", component: ExperienceStep },
  { label: "Education and skills", component: MoreStep },
  { label: "Review", component: ReviewStep },
];

const saveText: Record<SaveState, string> = {
  loading: "Loading your CV…",
  saving: "Saving…",
  saved: "Saved in this browser",
  failed: "Could not save in this browser. Download your CV before you leave.",
};

function BuilderShell() {
  const { cv, settings, step, setStep, saveState, cloudState, replaceDraft, updateSettings } = useBuilder();
  const [previewOpen, setPreviewOpen] = useState(false);
  const formTop = useRef<HTMLDivElement>(null);
  const Step = steps[step]?.component ?? TemplateStep;

  // Lock page scroll while the full-screen preview is open on small screens.
  useEffect(() => {
    document.body.style.overflow = previewOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [previewOpen]);

  function go(next: number) {
    setStep(next);
    formTop.current?.scrollIntoView({ block: "start" });
  }

  function startAgain() {
    if (!window.confirm("Reset the builder? Everything you have typed will be cleared. This cannot be undone.")) return;
    replaceDraft(emptyDraft());
    formTop.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="mx-auto max-w-[88rem] px-4 pb-24 pt-6 sm:px-5 lg:pb-12">
      <nav aria-label="Builder steps" ref={formTop}
        className="sticky top-0 z-30 -mx-4 flex scroll-mt-4 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-desk px-4 py-2 sm:-mx-5 sm:px-5"
      >
        <div className="order-last ml-auto flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={startAgain}
            disabled={saveState === "loading"}
            className="px-3 py-1.5 text-sm"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset
          </Button>
          {step < steps.length - 1 && (
            <Button onClick={() => go(step + 1)} className="px-3 py-1.5 text-sm">
              Next
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          )}
        </div>
        <ol className="flex flex-wrap gap-x-1 gap-y-2">
          {steps.map((item, index) => (
            <li key={item.label}>
              <button
                type="button"
                onClick={() => go(index)}
                aria-current={index === step ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full border-2 py-1 pl-1 pr-3 text-[0.95rem] font-semibold",
                  index === step
                    ? "border-ink bg-ink text-paper"
                    : "border-transparent hover:border-line hover:bg-paper",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-sm",
                    index === step ? "bg-marker text-on-marker" : "bg-desk-deep",
                  )}
                >
                  {index + 1}
                </span>
                <span className={index === step ? "" : "hidden sm:inline"}>{item.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          {saveState === "loading" ? (
            <div aria-busy="true" className="space-y-4">
              <div className="h-9 w-2/3 animate-pulse rounded bg-desk-deep" />
              <div className="h-5 w-full animate-pulse rounded bg-desk-deep" />
              <div className="h-40 w-full animate-pulse rounded-xl bg-desk-deep" />
            </div>
          ) : (
            <>
              <AiAssist />
              <Step />
            </>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {step > 0 && (
              <Button variant="secondary" onClick={() => go(step - 1)}>
                Back
              </Button>
            )}
            {step < steps.length - 1 && <Button onClick={() => go(step + 1)}>Next: {steps[step + 1].label}</Button>}
            <p
              role="status"
              className={cn("ml-auto text-sm", saveState === "failed" ? "font-semibold text-pen" : "text-ink-soft")}
            >
              {saveState === "saved" && cloudState === "synced"
                ? "Saved to your account"
                : saveState === "saved" && cloudState === "syncing"
                  ? "Saved here. Saving to your account…"
                  : saveState === "saved" && cloudState === "error"
                    ? "Saved in this browser. Could not save to your account yet."
                    : saveText[saveState]}
            </p>
          </div>
        </div>

        <section
          aria-label="CV preview"
          className={cn(
            "flex-col lg:sticky lg:top-4 lg:flex lg:h-[calc(100vh-2rem)] lg:self-start lg:rounded-xl lg:bg-desk-deep lg:p-4",
            previewOpen ? "fixed inset-0 z-40 flex bg-desk-deep p-4 pt-16" : "hidden",
          )}
        >
          {previewOpen && (
            <Button
              variant="secondary"
              onClick={() => setPreviewOpen(false)}
              className="fixed right-4 top-4 z-50 lg:hidden"
            >
              <X size={17} aria-hidden="true" />
              Close preview
            </Button>
          )}
          <CvPreview cv={cv} settings={settings}>
            <DesignControls compact className="contents" settings={settings} onChange={updateSettings} />
          </CvPreview>
        </section>
      </div>

      {!previewOpen && (
        <Button onClick={() => setPreviewOpen(true)} className="fixed bottom-4 right-4 z-30 lg:hidden">
          <Eye size={17} aria-hidden="true" />
          Preview
        </Button>
      )}
    </div>
  );
}

export function Builder() {
  return (
    <BuilderProvider>
      <BuilderShell />
    </BuilderProvider>
  );
}
