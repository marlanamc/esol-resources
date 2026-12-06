import { execFileSync } from "node:child_process";

// Inspect tracked and addable paths, including tracked files now matched by an
// ignore rule. Ignored local caches and Finder metadata cannot enter a commit.
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
  encoding: "utf8",
}).split("\0").filter(Boolean);
const blockedPaths = new Set([
  "prisma/dev.db",
  "prisma/dev.db-journal",
  "prisma/backups/dev.db.bak",
]);
const privateOutputDirectories = [
  "output/cycle1-engagement-2026-11-11/",
  "output/month-one-evaluation/",
  "output/student-evaluation-preview/",
];
const findings = [...new Set(files)].filter((file) =>
  file.split("/").at(-1) === ".DS_Store" ||
  blockedPaths.has(file) ||
  privateOutputDirectories.some((directory) => file.startsWith(directory)) ||
  /^output\/word-rescue\/release-backup-.*\.json$/.test(file)
);
if (findings.length) {
  console.error("[repo-hygiene] Remove these artifacts from Git tracking (preserve private data locally):");
  for (const file of findings.sort()) console.error(`- ${file}`);
  process.exitCode = 1;
}
