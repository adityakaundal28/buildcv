"use client";

import { useState } from "react";
import { SelectField, TextAreaField } from "@/components/ui/field";
import { profileSuggestions } from "@/content/suggestions";
import { useBuilder } from "@/lib/builder/store";
import { wordCount } from "@/lib/scoring";
import { Panel, StepHeading, SubHeading } from "../parts";

export function ProfileStep() {
  const { cv, updateCv } = useBuilder();
  const [groupId, setGroupId] = useState(profileSuggestions[0].id);
  const group = profileSuggestions.find((item) => item.id === groupId) ?? profileSuggestions[0];
  const words = wordCount(cv.summary);

  const setSummary = (summary: string) => updateCv((current) => ({ ...current, summary }));

  return (
    <div>
      <StepHeading
        title="Profile"
        intro="Three or four lines at the top of your CV: what you do, how long you have done it, and what you are good at."
      />
      <TextAreaField
        label="Your profile"
        hint={`${words} ${words === 1 ? "word" : "words"}. Aim for 30 to 90.`}
        rows={6}
        value={cv.summary}
        onValue={setSummary}
        maxLength={1500}
      />

      <SubHeading>Starting points</SubHeading>
      <p className="mb-3 text-ink-soft">
        Add one, then swap every <mark className="marker">[bracketed gap]</mark> for your own facts.
      </p>
      <SelectField
        label="Kind of work"
        value={groupId}
        onValue={setGroupId}
        options={profileSuggestions.map((item) => ({ value: item.id, label: item.label }))}
        className="mb-4 max-w-xs"
      />
      <ul className="space-y-3">
        {group.profiles.map((profile) => (
          <li key={profile}>
            <Panel className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <p className="flex-1 text-[0.95rem]">{profile}</p>
              <button
                type="button"
                className="shrink-0 rounded-lg border-2 border-ink px-3 py-1.5 text-sm font-semibold hover:bg-desk"
                onClick={() => setSummary(cv.summary.trim() ? `${cv.summary.trim()} ${profile}` : profile)}
              >
                Add to profile
              </button>
            </Panel>
          </li>
        ))}
      </ul>
    </div>
  );
}
