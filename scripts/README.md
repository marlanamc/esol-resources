# Scripts index

Operational scripts for seeding, imports, audits, and content generation. Invoked via `npm run …` in [`package.json`](../package.json) — prefer those aliases over calling files directly.

## Layout

| Folder | Purpose |
|--------|---------|
| [`checks/`](checks/) | CI audits, hygiene, maintenance reports, answer-position bias |
| [`import/`](import/) | Game/quiz import & sync (`import:*`, `delete:verb-quizzes`) |
| [`content/`](content/) | Audio/image generation, vocab curation (`audio:*`, `vocab:images`, `content:*`) |
| [`vocab/`](vocab/) | Weekly vocab seed, review sync, duplicate checks |
| [`db/`](db/) | Backups, recovery, diagnostics, and database maintenance |
| [`grammar/`](grammar/) | One-off grammar guide maintenance (release flags, dedupe) |
| [`quizzes/`](quizzes/) | Weekly quiz generation, synchronization, and historical backfills |
| [`activities/`](activities/) | Speaking release updates and UI metadata backfills |
| [`maintenance/`](maintenance/) | Password resets, course-map export, style migrations |
| [`migrations/`](migrations/) | Legacy data migration helpers |
| [`audio/`](audio/) | Upload `public/audio` to Vercel Blob |
| [`diagnostics/`](diagnostics/) | Ad-hoc diagnostic scripts |
| [`planning/`](planning/) | Summer wiki build |
| [`lib/`](lib/) | Shared helpers for scripts |
| [`data/`](data/) | Classroom objective generation |
| [`course-map/`](course-map/) | Course-map ordering, releases, and maintenance |
| [`gamification/`](gamification/) | Reward reconciliation tools |
| [`number-tower/`](number-tower/) | Number Tower audio generation |
| [`reference-sheets/`](reference-sheets/) | Grammar reference PDF generation and checks |
| [`slides/`](slides/) | Classroom recognition slides |
| [`study-log/`](study-log/) | Study-log import and backfills |
| [`users/`](users/) | Account and enrollment maintenance |
| [`word-rescue/`](word-rescue/) | Word Rescue audio, synchronization, and release tools |

## Root-level scripts

| File | npm alias |
|------|-----------|
| `check-env.mjs` | (prebuild) |
| `check-repo-hygiene.mjs` | `check:repo-hygiene` |
| `migrate-deploy.mjs` | (build; `db:migrate` runs Prisma directly) |
| `sync-gerund-csv.ts` | `sync:gerund-csv`, `sync:gerund-csv:check` |
| `sync-pos-frequency-corpus.ts` | `sync:pos-frequency-corpus` |
| `sync-course-map-order.ts` | `db:sync:course-map-order` |
| `e2e-seed.ts` | `ci:e2e:setup` |
| `build-grammar-progression.ts` | `docs:grammar` |
| `generate-pwa-icons.mjs` | Direct CLI; see usage in file |
| `grunt_worker.py` | Local Ollama helper; see usage in file |

## Database seeds (`prisma/`)

Most `db:seed:*` commands run `npx tsx prisma/seed-*.ts` — see `package.json` and [`../CLAUDE.md`](../CLAUDE.md).

## Conventions

- TypeScript scripts: run with `npx tsx` or `node --import tsx`
- Generated outputs → ignored `output/` or `tmp/`; see [output retention](../output/README.md). Existing audit conventions remain in [`../docs/audits/README.md`](../docs/audits/README.md).
- Do not commit `__pycache__/`, local DB files, or audit report outputs

## Legacy simple-tense importer

`npm run import:simple-tenses -- --dry-run` validates all five local HTML inputs
under `_legacy/activities/` without connecting to a database. Paths are resolved
relative to the script, so the command also works outside the repository root.
Missing inputs fail before any writes. Restore missing source files from your
local archive before importing; these legacy inputs are intentionally not in Git.

The `.ts` implementation is canonical; the duplicate `.js` and `.mjs` versions
were retired. Omit `--dry-run` only for an intentional import. The shared database
target guard applies. Existing activities are skipped by title, and failures
return a nonzero status. This legacy tool is not the current grammar seed workflow.

## Operational scripts versus disposable output

Dated migrations, backfills, and repair scripts are retained as operational
history. Do not rerun them merely to validate cleanup: they can change accounts,
student progress, or rewards. Prefer the documented npm alias for recurring work;
inspect the target and effect before running a one-off tool.

## Vocabulary definition review

Run `node scripts/diagnostics/audit-definitions.mjs` to generate local CSV and
review prompts in `audit/`. After reviewing suggested changes, preview them with
`node scripts/maintenance/apply-definition-rewrites.mjs --dry-run`. Preview mode
leaves both the vocabulary source and the prior application receipt unchanged.
Omitting `--dry-run` starts the interactive application workflow and can change
lesson content; follow the teaching-resource sync policy after finalized edits.
Both tools resolve paths from their own locations, independent of the shell's
working directory. Older receipts marked `dryRun: true` do not skip audit items.

## PWA icons

`node scripts/generate-pwa-icons.mjs` is the supported generator. It renders
`public/icon.svg` into the PNG icons used by the manifest and Apple home screen.
The old `content/generate-icons.js` placeholder generator has been retired.

## Retired classroom migration tools

These scripts were removed after reference and source checks. Their implementations
remain in Git history (last available together at `8a8d25b7`). Retirement does not
remove classroom materials, database activities, assignments, or student progress.

| Former path | Reason and current direction |
| --- | --- |
| `quizzes/update-class-objectives-verbs.js` | One-off hard-coded weeks 25–35 edits to the 2026 objectives; selected the first matching file and replaced its first table body. Do not replay against another school year. |
| `quizzes/update-class-objectives-quizzes.js` | One-off 2026 quiz-number correction using the old `ESOL_LMS/quizzes.json` and week-minus-14 mapping. Current quiz authoring uses `quizzes:build` / `quizzes:sync`; these are not replacements for editing historical handouts. |
| `activities/add-speaking-activities.js` | Old Markdown importer requires the missing `past-perfect-housing.md` and uses obsolete reader URLs. Retained Markdown sources are untouched. `import/import-speaking-activities.ts` handles the structured speaking collection, not a migration of these four old IDs. |
| `import/import-present-perfect-guide.js` | Obsolete HTML conversion upserts `present-perfect-guide`, which is now maintained by `prisma/seed-grammar-only.ts` (`db:seed:guides`). No legacy files or renderer support were removed. |

`data/rebuild_simplified_class_objectives.py` remains historical tooling, not a
validated replacement for the retired patchers: it also references old worksheet
and `ESOL_LMS` inputs. Do not run it against current materials without migration.

## Worksheet vocabulary shuffling

Preview an explicitly selected directory:

```sh
node scripts/vocab/shuffle-worksheet-vocab.js FY26/worksheets --dry-run
```

The tool recursively processes HTML, skips worksheets already containing the
shuffle snippet, and leaves files without a vocabulary matching section unchanged.
It validates required closing body tags before writing any file. Omit `--dry-run`
only for intentional content changes; finalized worksheet changes require the
teaching-resource sync workflow. There is no implicit school-year target.
