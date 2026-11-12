"use client";

import { TextField, controlClass } from "@/components/ui/field";
import { bulletGroupsForRole } from "@/content/suggestions";
import { newId } from "@/lib/builder/storage";
import { useBuilder } from "@/lib/builder/store";
import type { CvExperience } from "@/lib/cv/schema";
import { AddButton, Panel, RemoveButton, StepHeading, patchAt, removeAt } from "../parts";
import { SortableList } from "../sortable-list";

const MAX_BULLETS = 12;

function JobEditor({
  job,
  index,
  onChange,
  onRemove,
}: {
  job: CvExperience;
  index: number;
  onChange: (patch: Partial<CvExperience>) => void;
  onRemove: () => void;
}) {
  const groups = bulletGroupsForRole(job.role);
  const canAdd = job.bullets.length < MAX_BULLETS;

  return (
    <Panel>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-bold">{job.role || job.company || `Job ${index + 1}`}</h2>
        <RemoveButton label={`Remove job ${index + 1}`} onClick={onRemove} />
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <TextField label="Job title" value={job.role} onValue={(role) => onChange({ role })} />
        <TextField label="Employer" value={job.company} onValue={(company) => onChange({ company })} />
        <TextField label="Location" value={job.location} onValue={(location) => onChange({ location })} className="sm:col-span-2" />
        <TextField label="Start" hint="For example Mar 2022" value={job.start} onValue={(start) => onChange({ start })} />
        <div>
          <TextField
            label="End"
            value={job.current ? "" : job.end}
            onValue={(end) => onChange({ end })}
            disabled={job.current}
            placeholder={job.current ? "Present" : undefined}
          />
          <label className="mt-2 flex items-center gap-2 text-[0.95rem]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--ink)]"
              checked={job.current}
              onChange={(event) => onChange({ current: event.target.checked })}
            />
            I work here now
          </label>
        </div>
      </div>

      <h3 className="mb-2 mt-6 font-sans text-[0.95rem] font-semibold tracking-normal">
        What you did, one point per line
      </h3>
      <SortableList
        items={job.bullets}
        getId={(_, bulletIndex) => `bullet-${bulletIndex}`}
        itemLabel="bullet point"
        onReorder={(bullets) => onChange({ bullets })}
        className="space-y-2"
        renderItem={(bullet, bulletIndex) => (
          <div className="flex items-start gap-1">
            <textarea
              rows={2}
              aria-label={`Bullet point ${bulletIndex + 1}`}
              className={`${controlClass} resize-y`}
              value={bullet}
              maxLength={500}
              onChange={(event) =>
                onChange({ bullets: job.bullets.map((item, i) => (i === bulletIndex ? event.target.value : item)) })
              }
            />
            <RemoveButton
              label={`Remove bullet point ${bulletIndex + 1}`}
              onClick={() => onChange({ bullets: removeAt(job.bullets, bulletIndex) })}
            />
          </div>
        )}
      />
      {canAdd && (
        <div className="mt-3">
          <AddButton onClick={() => onChange({ bullets: [...job.bullets, ""] })}>Add a bullet point</AddButton>
        </div>
      )}

      <details className="mt-5 rounded-lg bg-desk p-3">
        <summary className="cursor-pointer font-semibold">Suggested bullet points</summary>
        <p className="mt-2 text-sm text-ink-soft">
          Choose any that are true for you, then replace each <mark className="marker">[gap]</mark> with your own
          figure.
        </p>
        {groups.map((group) => (
          <div key={group.id} className="mt-3">
            <p className="text-sm font-semibold">{group.label}</p>
            <ul className="mt-1 space-y-1">
              {group.bullets.map((bullet) => (
                <li key={bullet}>
                  <button
                    type="button"
                    disabled={!canAdd || job.bullets.includes(bullet)}
                    onClick={() => onChange({ bullets: [...job.bullets.filter((item) => item.trim()), bullet] })}
                    className="w-full rounded-md px-2 py-1.5 text-left text-[0.95rem] hover:bg-paper disabled:opacity-50"
                  >
                    <span aria-hidden="true" className="mr-2 font-bold">
                      +
                    </span>
                    {bullet}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>
    </Panel>
  );
}

export function ExperienceStep() {
  const { cv, updateCv } = useBuilder();
  const setJobs = (experience: CvExperience[]) => updateCv((current) => ({ ...current, experience }));

  const addJob = () =>
    setJobs([
      ...cv.experience,
      { id: newId(), role: "", company: "", location: "", start: "", end: "", current: false, bullets: [""] },
    ]);

  return (
    <div>
      <StepHeading
        title="Work experience"
        intro="Most recent job first. Include placements, volunteering and part-time work if you are early in your career."
      />
      {cv.experience.length === 0 ? (
        <Panel className="text-center">
          <p className="mb-4 text-ink-soft">No jobs yet. Add your current or most recent one to begin.</p>
          <AddButton onClick={addJob}>Add a job</AddButton>
        </Panel>
      ) : (
        <>
          <SortableList
            items={cv.experience}
            getId={(job) => job.id}
            itemLabel="job"
            onReorder={setJobs}
            className="space-y-4"
            renderItem={(job, index) => (
              <JobEditor
                job={job}
                index={index}
                onChange={(patch) => setJobs(patchAt(cv.experience, index, patch))}
                onRemove={() => setJobs(removeAt(cv.experience, index))}
              />
            )}
          />
          {cv.experience.length < 20 && (
            <div className="mt-4 pl-8">
              <AddButton onClick={addJob}>Add another job</AddButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}
