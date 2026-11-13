"use client";

import { FileUp } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_BYTES = 4 * 1024 * 1024;

interface UploadDropProps {
  busy: boolean;
  /** 0 to 100 while the file is being sent, then null while the server works on it. */
  progress: number | null;
  error: string;
  onFile: (file: File) => void;
  onError: (message: string) => void;
}

export function UploadDrop({ busy, progress, error, onFile, onError }: UploadDropProps) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function choose(file: File | undefined) {
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      onError("Choose a PDF or Word (.docx) file. Other formats, including old .doc files, are not supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      onError("That file is larger than 4 MB. Export a smaller PDF or remove large images, then try again.");
      return;
    }
    onFile(file);
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          if (!busy) choose(event.dataTransfer.files[0]);
        }}
        className={cn(
          "rounded-2xl border-[3px] border-dashed bg-paper px-6 py-12 text-center transition-colors",
          over ? "border-ink bg-marker/30" : "border-ink-soft",
        )}
      >
        <input
          ref={input}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          aria-label="Choose your CV file"
          disabled={busy}
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {busy ? (
          <div role="status" aria-live="polite">
            <p className="font-display text-2xl font-bold">
              {progress !== null && progress < 100 ? `Uploading… ${progress}%` : "Reading and scoring your CV…"}
            </p>
            <div className="mx-auto mt-5 h-3 w-full max-w-sm overflow-hidden rounded-full bg-desk-deep">
              <div
                className={cn("h-full rounded-full bg-ink transition-[width]", (progress === null || progress >= 100) && "animate-pulse")}
                style={{ width: `${progress ?? 100}%` }}
              />
            </div>
            <p className="mt-4 text-ink-soft">This usually takes under half a minute.</p>
          </div>
        ) : (
          <>
            <FileUp size={40} className="mx-auto" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl font-bold">Drop your CV here</p>
            <p className="mt-1 text-ink-soft">PDF or Word (.docx), up to 4 MB</p>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="mt-6 inline-flex rounded-lg border-2 border-ink bg-marker px-6 py-3 text-[1.05rem] text-on-marker font-semibold shadow-[3px_3px_0_var(--ink)] hover:bg-marker-deep"
            >
              Choose a file
            </button>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-lg border-2 border-pen bg-paper p-4 font-medium text-pen">
          {error}
        </p>
      )}
    </div>
  );
}
