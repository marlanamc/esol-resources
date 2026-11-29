import { PrismaClient } from "@prisma/client";
import { MAP } from "../src/lib/content-kind";
import { requireSafeDbTarget } from "../scripts/lib/require-safe-db-target.js";

const prisma = new PrismaClient();

export const NUMBER_TOWER_ACTIVITY_ID = "number-tower";
const GUIDED_NUMBERS_ID = "numbers-through-trillions-guided";

// One Numbers game for the Course Map (Unit 4, Spending + Budgeting). Numbers
// are generated in code, so this row only stores the type and the
// "Extra practice" link to the original Numbers Game.
async function main() {
  requireSafeDbTarget("seed the Number Tower game");

  const teacher = await prisma.user.findFirst({ where: { role: "teacher" }, select: { id: true } });
  if (!teacher) {
    throw new Error("No teacher account found. Create or seed a teacher before seeding Number Tower.");
  }

  // The original Numbers Game stays as it is (all categories, typing practice);
  // Number Tower links to it as free practice.
  const numbersGame =
    (await prisma.activity.findFirst({
      where: { ui: "numbers", deletedAt: null, id: { not: GUIDED_NUMBERS_ID } },
      select: { id: true },
      orderBy: { createdAt: "asc" },
    })) ??
    (await prisma.activity.findFirst({ where: { id: GUIDED_NUMBERS_ID, deletedAt: null }, select: { id: true } }));
  if (!numbersGame) {
    console.warn("Numbers Game not found; the Extra practice link will be hidden.");
  }

  const data = {
    title: "Number Tower: Numbers Through Trillions",
    description: "Climb from 0 to a trillion: hear numbers, read them, build them with word tiles, and write them. Every floor is open.",
    content: JSON.stringify({
      type: "number-tower",
      ...(numbersGame ? { extraPracticeActivityId: numbersGame.id } : {}),
    }),
    type: "game",
    ui: "number-tower",
    category: "numbers",
    level: "beginner",
    isReleased: true,
    // "map" so the Course Map shows it (Unit 4, Spending + Budgeting).
    contentKind: MAP,
    createdBy: teacher.id,
  };

  await prisma.activity.upsert({
    where: { id: NUMBER_TOWER_ACTIVITY_ID },
    update: data,
    create: { id: NUMBER_TOWER_ACTIVITY_ID, ...data },
  });
  console.log(`Synced ${NUMBER_TOWER_ACTIVITY_ID}${numbersGame ? ` (extra practice → ${numbersGame.id})` : ""}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
