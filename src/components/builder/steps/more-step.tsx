"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { TextAreaField, TextField, controlClass } from "@/components/ui/field";
import { newId } from "@/lib/builder/storage";
import { useBuilder } from "@/lib/builder/store";
import type { CvDocument } from "@/lib/cv/schema";
import { AddButton, Panel, RemoveButton, StepHeading, SubHeading, patchAt, removeAt } from "../parts";

function SkillsEditor() {
  const { cv, updateCv } = useBuilder();
  const [draft, setDraft] = useState("");

  function addSkills() {
    const incoming = draft
      .split(",")
      .map((skill) => skill.trim().slice(0, 60))
      .filter(Boolean);
    if (incoming.length === 0) return;
    updateCv((current) => {
      const existing = new Set(current.skills.map((skill) => skill.toLowerCase()));
      const fresh = incoming.filter((skill) => !existing.has(skill.toLowerCase()));
      return { ...current, skills: [...current.skills, ...fresh].slice(0, 40) };
    });
    setDraft("");
  }

  return (
    <div>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          addSkills();
        }}
      >
        <TextField
          label="Add skills"
          hint="Type one, or several separated by commas, then press Enter."
          value={draft}
          onValue={setDraft}
          className="flex-1"
        />
        <button
          type="submit"
          className="mb-7 rounded-lg border-2 border-ink px-4 py-2 font-semibold hover:bg-paper"
        >
          Add
        </button>
      </form>
      {cv.skills.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Your skills">
          {cv.skills.map((skill, index) => (
            <li key={skill} className="flex items-center gap-1 rounded-full border border-ink-soft bg-paper py-1 pl-3 pr-1">
              {skill}
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                className="rounded-full p-1 hover:bg-desk hover:text-pen"
                onClick={() => updateCv((current) => ({ ...current, skills: removeAt(current.skills, index) }))}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MoreStep() {
  const { cv, updateCv } = useBuilder();
  const set = <K extends keyof CvDocument>(key: K, value: CvDocument[K]) =>
    updateCv((current) => ({ ...current, [key]: value }));

  return (
    <div>
      <StepHeading
        title="Education and skills"
        intro="Add what applies to you. Sections you leave empty do not appear on your CV."
      />

      <SubHeading>Education</SubHeading>
      <ul className="space-y-4">
        {cv.education.map((item, index) => (
          <li key={item.id}>
            <Panel>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">{item.qualification || `Qualification ${index + 1}`}</h3>
                <RemoveButton
                  label={`Remove qualification ${index + 1}`}
                  onClick={() => set("education", removeAt(cv.education, index))}
                />
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Qualification"
                  hint="For example BSc Computer Science, 2:1"
                  value={item.qualification}
                  onValue={(qualification) => set("education", patchAt(cv.education, index, { qualification }))}
                  className="sm:col-span-2"
                />
                <TextField
                  label="School, college or university"
                  value={item.institution}
                  onValue={(institution) => set("education", patchAt(cv.education, index, { institution }))}
                  className="sm:col-span-2"
                />
                <TextField
                  label="Start"
                  value={item.start}
                  onValue={(start) => set("education", patchAt(cv.education, index, { start }))}
                />
                <TextField
                  label="End"
                  value={item.end}
                  onValue={(end) => set("education", patchAt(cv.education, index, { end }))}
                />
                <TextAreaField
                  label="Details"
                  hint="Optional: relevant modules, dissertation, awards."
                  rows={2}
                  value={item.details}
                  onValue={(details) => set("education", patchAt(cv.education, index, { details }))}
                  className="sm:col-span-2"
                />
              </div>
            </Panel>
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <AddButton
          onClick={() =>
            set("education", [
              ...cv.education,
              { id: newId(), qualification: "", institution: "", location: "", start: "", end: "", details: "" },
            ])
          }
        >
          Add a qualification
        </AddButton>
      </div>

      <SubHeading>Skills</SubHeading>
      <SkillsEditor />

      <SubHeading>Certifications</SubHeading>
      <ul className="space-y-3">
        {cv.certifications.map((cert, index) => (
          <li key={cert.id} className="flex items-end gap-2">
            <TextField
              label="Certificate"
              value={cert.name}
              onValue={(name) => set("certifications", patchAt(cv.certifications, index, { name }))}
              className="flex-1"
            />
            <TextField
              label="Issued by"
              value={cert.issuer}
              onValue={(issuer) => set("certifications", patchAt(cv.certifications, index, { issuer }))}
              className="w-1/4"
            />
            <TextField
              label="Year"
              value={cert.year}
              onValue={(year) => set("certifications", patchAt(cv.certifications, index, { year }))}
              className="w-20"
              inputMode="numeric"
            />
            <RemoveButton
              label={`Remove certificate ${index + 1}`}
              onClick={() => set("certifications", removeAt(cv.certifications, index))}
            />
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <AddButton
          onClick={() => set("certifications", [...cv.certifications, { id: newId(), name: "", issuer: "", year: "" }])}
        >
          Add a certificate
        </AddButton>
      </div>

      <SubHeading>Languages</SubHeading>
      <ul className="space-y-3">
        {cv.languages.map((lang, index) => (
          <li key={lang.id} className="flex items-end gap-2">
            <TextField
              label="Language"
              value={lang.name}
              onValue={(name) => set("languages", patchAt(cv.languages, index, { name }))}
              className="flex-1"
            />
            <TextField
              label="Level"
              value={lang.level}
              onValue={(level) => set("languages", patchAt(cv.languages, index, { level }))}
              className="flex-1"
              placeholder="Fluent"
            />
            <RemoveButton
              label={`Remove language ${index + 1}`}
              onClick={() => set("languages", removeAt(cv.languages, index))}
            />
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <AddButton onClick={() => set("languages", [...cv.languages, { id: newId(), name: "", level: "" }])}>
          Add a language
        </AddButton>
      </div>

      <SubHeading>Your own sections</SubHeading>
      <p className="mb-3 text-ink-soft">For anything else: projects, volunteering, publications, interests.</p>
      <ul className="space-y-4">
        {cv.custom.map((section, index) => (
          <li key={section.id}>
            <Panel>
              <div className="flex items-end gap-2">
                <TextField
                  label="Section heading"
                  value={section.title}
                  onValue={(title) => set("custom", patchAt(cv.custom, index, { title }))}
                  className="flex-1"
                />
                <RemoveButton label={`Remove section ${index + 1}`} onClick={() => set("custom", removeAt(cv.custom, index))} />
              </div>
              <label className="mb-1 mt-4 block text-[0.95rem] font-semibold" htmlFor={`custom-${section.id}`}>
                Items, one per line
              </label>
              <textarea
                id={`custom-${section.id}`}
                rows={4}
                className={`${controlClass} resize-y`}
                value={section.items.join("\n")}
                onChange={(event) =>
                  set(
                    "custom",
                    patchAt(cv.custom, index, {
                      items: event.target.value
                        .split("\n")
                        .slice(0, 12)
                        .map((line) => line.slice(0, 500)),
                    }),
                  )
                }
              />
            </Panel>
          </li>
        ))}
      </ul>
      {cv.custom.length < 6 && (
        <div className="mt-3">
          <AddButton onClick={() => set("custom", [...cv.custom, { id: newId(), title: "Projects", items: [] }])}>
            Add a section
          </AddButton>
        </div>
      )}
    </div>
  );
}
