/**
 * Course Map copies of the pronunciation labs.
 *
 * The labs (pron-*-listening, pron-mixed-review) are Practice Library activities
 * (contentKind "practice"). getVisibleMap only links a map item to an activity
 * whose contentKind is "map", so map tiles pointing at the library rows were
 * inert. Switching the originals to "map" would pull them out of the Practice
 * Library, so (like the "-guided" wrappers in sync-guided-course-map-wrappers.ts)
 * each lab gets a "-map" copy that the Course Map links to instead.
 *
 * Content is copied from the library row, so run this after
 * prisma/seed-pronunciation-expansion.ts whenever lab content changes.
 *
 * Usage: node --env-file=.env --import tsx scripts/course-map/sync-pronunciation-map-wrappers.ts
 */
import { PrismaClient } from "@prisma/client";
import { MAP } from "../../src/lib/content-kind";

const { requireSafeDbTarget } = require("../lib/require-safe-db-target");

const PRONUNCIATION_MAP_SOURCES = [
  "pron-short-i-long-e-listening",
  "pron-b-v-listening",
  "pron-r-l-listening",
  "pron-sh-ch-listening",
  "pron-s-th-listening",
  "pron-v-w-listening",
  "pron-p-b-listening",
  "pron-mixed-review",
] as const;

const pronunciationMapId = (sourceId: string) => `${sourceId}-map`;

const prisma = new PrismaClient();

async function main() {
  requireSafeDbTarget("sync pronunciation Course Map copies");

  const sources = await prisma.activity.findMany({
    where: { id: { in: [...PRONUNCIATION_MAP_SOURCES] }, deletedAt: null },
  });
  const missing = PRONUNCIATION_MAP_SOURCES.filter((id) => !sources.some((s) => s.id === id));
  if (missing.length) {
    throw new Error(`Missing pronunciation source activities: ${missing.join(", ")}. Run prisma/seed-pronunciation-expansion.ts first.`);
  }

  for (const source of sources) {
    const id = pronunciationMapId(source.id);
    const fields = {
      title: source.title,
      description: source.description,
      type: source.type,
      ui: source.ui,
      category: source.category,
      level: source.level,
      content: source.content,
      isReleased: true,
      contentKind: MAP,
      createdBy: source.createdBy,
    };
    await prisma.activity.upsert({ where: { id }, update: fields, create: { id, ...fields } });
    console.log(`Synced ${id} (from ${source.id})`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
