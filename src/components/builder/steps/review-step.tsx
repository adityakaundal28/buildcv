"use client";

import { useMemo } from "react";
import { useBuilder } from "@/lib/builder/store";
import { scoreCv } from "@/lib/scoring";
import { DesignControls } from "../design-controls";
import { DownloadButtons } from "../download-buttons";
import { StepHeading, SubHeading } from "../parts";
import { ScorePanel } from "../score-panel";
import { TemplatePicker } from "../template-picker";

export function ReviewStep() {
  const { cv, settings, updateSettings } = useBuilder();
  const score = useMemo(() => scoreCv(cv), [cv]);

  return (
    <div>
      <StepHeading title="Review and download" intro="Check your score, adjust the look, then take your file." />

      <ScorePanel score={score} />

      <SubHeading>Download</SubHeading>
      <p className="mb-3 text-ink-soft">
        Free, with no watermark. PDF keeps the design exactly; Word and plain text are for forms that ask for them.
      </p>
      <DownloadButtons cv={cv} settings={settings} />

      <SubHeading>Look</SubHeading>
      <DesignControls settings={settings} onChange={updateSettings} showTemplate={false} />

      <SubHeading>Template</SubHeading>
      <TemplatePicker columns="grid-cols-3 sm:grid-cols-4" />
    </div>
  );
}
