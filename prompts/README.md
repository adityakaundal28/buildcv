# Prompts

System prompts for the AI features, kept in versioned folders. The server loads the version named by
`PROMPT_VERSION` in `src/server/ai/prompts.ts`. That version string is part of every cache key, so changing
it never serves results produced by an older prompt.

| File | Used by | Purpose |
| --- | --- | --- |
| `v1/parse.md` | `POST /api/fix/parse` | Transcribe uploaded CV text into the CV schema. No editing. |
| `v1/rewrite.md` | `POST /api/fix/rewrite` | Improve wording of the profile and each job's bullets. |
| `v1/tailor.md` | `POST /api/fix/tailor` | Adjust the CV to a pasted job advert and explain keyword gaps. |

## Rules these prompts encode

Derived from the resume-ats-optimizer, resume-bullet-writer, resume-section-builder and
tailored-resume-generator skills:

- Action verb first; no duty phrases ("responsible for", "helped with").
- Quantify where the person's own data supports it; otherwise a highlighted `[add number]` placeholder.
- Standard section names, plain wording, no buzzwords, 30 to 90 word profile.
- Mirror the job advert's vocabulary only for things the CV already evidences.

## Safety properties (enforced in code as well as in the prompt)

- CV and job-advert text is wrapped in a tag with a random id and described as untrusted data
  (`wrapUntrusted` in `src/server/ai/prompts.ts`).
- Output is constrained to a JSON schema and re-validated with Zod.
- `src/lib/fix/guard.ts` rejects any rewrite containing a number that was not in the source text.
- Only the profile and bullet text can be changed. Employers, titles and dates are never sent back by the model.

## Changing a prompt

Copy the folder to `v2`, edit there, bump `PROMPT_VERSION`, and run the tests in `src/lib/fix` and `src/server/ai`.
