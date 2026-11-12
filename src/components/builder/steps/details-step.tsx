"use client";

import { useRef, useState } from "react";
import { TextField } from "@/components/ui/field";
import { useBuilder } from "@/lib/builder/store";
import type { CvDocument } from "@/lib/cv/schema";
import { AddButton, RemoveButton, StepHeading, SubHeading, patchAt, removeAt } from "../parts";

const PHOTO_SIZE = 240;
const MAX_PHOTO_FILE_BYTES = 8_000_000;

/** Crops an image file to a centred square and returns it as a small JPEG data URL. */
async function toSquareDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_SIZE;
  canvas.height = PHOTO_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    PHOTO_SIZE,
    PHOTO_SIZE,
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function DetailsStep() {
  const { cv, updateCv } = useBuilder();
  const { basics } = cv;
  const fileInput = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState("");

  const setBasics = (patch: Partial<CvDocument["basics"]>) =>
    updateCv((current) => ({ ...current, basics: { ...current.basics, ...patch } }));

  async function handlePhoto(file: File | undefined) {
    setPhotoError("");
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_PHOTO_FILE_BYTES) {
      setPhotoError("Choose a JPG, PNG or WebP image under 8 MB.");
      return;
    }
    try {
      setBasics({ photoUrl: await toSquareDataUrl(file) });
    } catch {
      setPhotoError("That image could not be read. Try a different file.");
    }
  }

  return (
    <div>
      <StepHeading
        title="Your details"
        intro="How employers reach you. A town or city is enough; you do not need your full address."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Full name"
          value={basics.fullName}
          onValue={(fullName) => setBasics({ fullName })}
          autoComplete="name"
          className="sm:col-span-2"
        />
        <TextField
          label="Job title"
          hint="The title you have or the one you are applying for."
          value={basics.headline}
          onValue={(headline) => setBasics({ headline })}
          autoComplete="organization-title"
          className="sm:col-span-2"
        />
        <TextField
          label="Email"
          type="email"
          value={basics.email}
          onValue={(email) => setBasics({ email })}
          autoComplete="email"
        />
        <TextField label="Phone" type="tel" value={basics.phone} onValue={(phone) => setBasics({ phone })} autoComplete="tel" />
        <TextField
          label="Location"
          value={basics.location}
          onValue={(location) => setBasics({ location })}
          autoComplete="address-level2"
          className="sm:col-span-2"
        />
      </div>

      <SubHeading>Links</SubHeading>
      <p className="mb-3 text-ink-soft">LinkedIn, a portfolio or a personal site. Leave this empty if you have none.</p>
      <ul className="space-y-3">
        {basics.links.map((link, index) => (
          <li key={index} className="flex items-end gap-2">
            <TextField
              label="Name"
              value={link.label}
              onValue={(label) => setBasics({ links: patchAt(basics.links, index, { label }) })}
              className="w-1/3"
            />
            <TextField
              label="Address"
              value={link.url}
              onValue={(url) => setBasics({ links: patchAt(basics.links, index, { url }) })}
              className="flex-1"
              inputMode="url"
            />
            <RemoveButton
              label={`Remove link ${index + 1}`}
              onClick={() => setBasics({ links: removeAt(basics.links, index) })}
            />
          </li>
        ))}
      </ul>
      {basics.links.length < 6 && (
        <div className="mt-3">
          <AddButton onClick={() => setBasics({ links: [...basics.links, { label: "LinkedIn", url: "" }] })}>
            Add a link
          </AddButton>
        </div>
      )}

      <SubHeading>Photo</SubHeading>
      <p className="mb-3 text-ink-soft">
        Optional. In the UK, Ireland, the US and Canada, employers generally prefer CVs without a photo.
      </p>
      <div className="flex items-center gap-4">
        {basics.photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
          <img src={basics.photoUrl} alt="Your photo" className="h-16 w-16 rounded-full object-cover" />
        )}
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose a photo"
          onChange={(event) => {
            void handlePhoto(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <AddButton onClick={() => fileInput.current?.click()}>{basics.photoUrl ? "Change photo" : "Add a photo"}</AddButton>
        {basics.photoUrl && <RemoveButton label="Remove photo" onClick={() => setBasics({ photoUrl: undefined })} />}
      </div>
      {photoError && (
        <p role="alert" className="mt-2 font-medium text-pen">
          {photoError}
        </p>
      )}
    </div>
  );
}
