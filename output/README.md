# Output retention

This directory holds generated previews, local analyses, and operational evidence.
New output is ignored by default. Existing tracked teaching deliverables and
release records remain tracked; ignoring a directory does not untrack its files.

| Material | Policy |
| --- | --- |
| Student exports, recovery snapshots, engagement reports | Keep local and private; never force-add to Git. Back up securely before removing local copies. |
| `lesson-sync/` | Preserve receipts for retries and verification. Readbacks, thumbnails, and temporary PDFs stay local. A sanitized receipt may be explicitly added after review. |
| Playwright screenshots, mobile QA, generated previews | Regenerate as needed; remove only after the task is complete and the evidence is no longer needed. |
| `pdf/`, `quizzes/`, `releases/` | Preserve existing tracked deliverables and release evidence. Review new files individually before explicitly adding them. |

Keep authored classroom sources and final teaching materials in `FY27/` and app
assets in `public/`. Do not move linked teaching files just to tidy this folder.
See [scripts](../scripts/README.md) for generators and
[contributing](../CONTRIBUTING.md) for validation and release conventions.

The `cycle1-engagement-2026-11-11/` report and evidence are retained locally but
removed from the Git index because they contain student records. This does not
remove earlier versions from Git history. Do not publish or re-add that folder.

No automatic age-based deletion is configured. Review temporary output after a
completed task; preserve sources, final deliverables, sync receipts, and recovery
evidence. `.next/` at the repository root is a regenerable build cache and can be
cleared when no development server or build is using it.
