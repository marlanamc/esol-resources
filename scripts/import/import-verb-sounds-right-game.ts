/**
 * Script to import the "Pick the Word That Sounds Right" verb game
 * Uses MatchingGame format with support for single and two-blank sentences
 *
 * Single-blank format: sentence :: correct :: wrong :: tense :: explanation
 * Two-blank format: sentence :: correct1 :: wrong1 :: tense1 :: explain1 :: correct2 :: wrong2 :: tense2 :: explain2
 *
 * Verbs from Quizzes 1-7: be, have, do, make, go, come, find, buy, keep, build,
 * pay, hold, break, leave, sell, burst, freeze, leak, call, fix, sleep, wake,
 * eat, drink, sit, spend, cost, lend, give, send, write, submit, work, apply, meet
 *
 * Usage: npx tsx scripts/import/import-verb-sounds-right-game.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SUPPORTED_TENSES = new Set([
  'present-simple',
  'present-continuous',
  'present-perfect',
  'present-perfect-continuous',
  'past-simple',
  'past-continuous',
  'past-perfect',
  'past-perfect-continuous',
  'future-simple',
  'future-continuous',
  'future-perfect',
]);

function normalizeOption(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function validateGameContent(content: string): void {
  const issues: string[] = [];
  const lines = content.split('\n');

  const addIssue = (lineNumber: number, message: string, line: string) => {
    issues.push(`Line ${lineNumber}: ${message} -> ${line}`);
  };

  lines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = rawLine.trim();
    if (!line || line.startsWith('[ROUND') || !line.includes('_____') || !line.includes('::')) return;

    const parts = line.split('::').map((s) => s.trim());
    const sentence = parts[0] ?? '';
    const blankCount = (sentence.match(/_____/g) || []).length;

    if (blankCount === 1) {
      const correct = parts[1] ?? '';
      const wrong = parts[2] ?? '';
      if (!correct || !wrong) {
        addIssue(lineNumber, 'Missing single-blank options', line);
        return;
      }
      if (normalizeOption(correct) === normalizeOption(wrong)) {
        addIssue(lineNumber, `Duplicate single-blank options "${correct}"`, line);
      }
      return;
    }

    if (blankCount !== 2) return;

    let correct1 = '';
    let wrong1 = '';
    let correct2 = '';
    let wrong2 = '';

    if (parts.length >= 9) {
      // Canonical two-blank format:
      // sentence :: correct1 :: wrong1 :: tense1 :: explain1 :: correct2 :: wrong2 :: tense2 :: explain2
      correct1 = parts[1] ?? '';
      wrong1 = parts[2] ?? '';
      correct2 = parts[5] ?? '';
      wrong2 = parts[6] ?? '';
    } else if (parts.length >= 8 && !SUPPORTED_TENSES.has(parts[3] ?? '') && SUPPORTED_TENSES.has(parts[5] ?? '')) {
      // Legacy compact two-blank format:
      // sentence :: correct1 :: wrong1 :: correct2 :: wrong2 :: tense1 :: tense2 :: explanation
      correct1 = parts[1] ?? '';
      wrong1 = parts[2] ?? '';
      correct2 = parts[3] ?? '';
      wrong2 = parts[4] ?? '';
    } else if (parts.length >= 7) {
      // Best-effort fallback when explanation fields are omitted.
      correct1 = parts[1] ?? '';
      wrong1 = parts[2] ?? '';
      correct2 = parts[5] ?? '';
      wrong2 = parts[6] ?? '';
    } else {
      addIssue(lineNumber, 'Too few fields for two-blank row', line);
      return;
    }

    if (!correct1 || !wrong1 || !correct2 || !wrong2) {
      addIssue(lineNumber, 'Missing two-blank options', line);
      return;
    }
    if (normalizeOption(correct1) === normalizeOption(wrong1)) {
      addIssue(lineNumber, `Duplicate blank-1 options "${correct1}"`, line);
    }
    if (normalizeOption(correct2) === normalizeOption(wrong2)) {
      addIssue(lineNumber, `Duplicate blank-2 options "${correct2}"`, line);
    }
  });

  if (issues.length > 0) {
    throw new Error(`Game content validation failed with ${issues.length} issue(s):\n${issues.join('\n')}`);
  }
}

const gameContent = `[ROUND 1 - Present Simple vs Past Simple]
She _____ to work every day. :: goes :: went :: present-simple :: "Every day" tells us this is a regular habit, so we use present simple: "She goes."
I _____ him at the party last night. :: met :: meet :: past-simple :: "Last night" is a finished time in the past, so we use past simple: "I met."
He _____ coffee every morning. :: drinks :: drank :: present-simple :: "Every morning" is a routine, so we use present simple: "He drinks."
They _____ a new house last year. :: bought :: buy :: past-simple :: "Last year" is finished, so we use past simple: "They bought."
She _____ hard to support her family. :: works :: worked :: present-simple :: This describes her life in general (a fact), so we use present simple: "She works."
We _____ to the beach yesterday. :: went :: go :: past-simple :: "Yesterday" is finished, so we use past simple: "We went."
The shop _____ at 9am every day. :: opens :: opened :: present-simple :: A regular schedule uses present simple: "The shop opens."
I _____ my keys on the table this morning. :: left :: leave :: past-simple :: This morning is finished (it happened earlier), so we use past simple: "I left."
He _____ two languages fluently. :: speaks :: spoke :: present-simple :: A permanent ability uses present simple: "He speaks."
She _____ the answer to that question. :: found :: finds :: past-simple :: This is about a moment when she discovered it (completed action), so past simple: "She found."

[ROUND 2 - Present Continuous vs Past Continuous]
She _____ dinner right now. :: is cooking :: was cooking :: present-continuous :: "Right now" means it's happening at this moment: "She is cooking."
I _____ when you _____ me. :: was sleeping :: am sleeping :: past-continuous :: I was in the middle of sleeping (ongoing). :: called :: were calling :: past-simple :: You "called" is a single completed action.
They _____ TV at the moment. :: are watching :: were watching :: present-continuous :: "At the moment" = right now, so present continuous: "They are watching."
He _____ a book when the lights _____ out. :: was reading :: is reading :: past-continuous :: He was in the middle of reading (ongoing action). :: went :: were going :: past-simple :: The lights "went out" is a sudden completed action that interrupted.
We _____ for the bus right now. :: are waiting :: were waiting :: present-continuous :: "Right now" tells us it's happening now: "We are waiting."
She _____ on a big project last month. :: was working :: is working :: past-continuous :: "Last month" is in the past, and it was ongoing: "She was working."
The children _____ in the garden now. :: are playing :: were playing :: present-continuous :: "Now" means the present moment: "The children are playing."
I _____ about you when you _____. :: was thinking :: am thinking :: past-continuous :: I was in the middle of thinking (ongoing). :: texted :: were texting :: past-simple :: You "texted" is a single completed action.
Look! It _____! :: is raining :: was raining :: present-continuous :: "Look!" draws attention to something happening now: "It is raining!"
At 8pm last night, we _____ dinner. :: were eating :: are eating :: past-continuous :: At a specific past time, the action was in progress: "We were eating."

[ROUND 3 - Present Perfect vs Past Simple]
I have _____ that movie three times. :: seen :: saw :: present-perfect :: "Three times" counts experiences in your life up to now: "I have seen."
She _____ to Paris last summer. :: went :: has gone :: past-simple :: "Last summer" is a specific finished time: "She went."
They have _____ in London for five years. :: lived :: live :: present-perfect :: "For five years" and they still live there now: "They have lived."
He _____ his homework an hour ago. :: finished :: has finished :: past-simple :: "An hour ago" is a specific past time: "He finished."
I have never _____ sushi. :: eaten :: ate :: present-perfect :: "Never" talks about your whole life experience: "I have never eaten."
We _____ married in 2019. :: got :: have gotten :: past-simple :: "In 2019" is a specific year in the past: "We got married."
She has _____ a lot of money this year. :: spent :: spend :: present-perfect :: "This year" includes the present, so: "She has spent."
They _____ to the new restaurant yesterday. :: went :: have gone :: past-simple :: "Yesterday" is finished: "They went."
I have _____ my report. Can I go home? :: submitted :: submit :: present-perfect :: The action just finished and affects now (can I go?): "I have submitted."
He _____ his job last week. :: lost :: has lost :: past-simple :: "Last week" is a specific finished time: "He lost."

[ROUND 4 - Future Simple vs Present Continuous (future)]
I _____ you tomorrow. :: will call :: am calling :: future-simple :: A promise or decision made now: "I will call you."
We _____ dinner with friends tonight. :: are having :: will have :: present-continuous :: An arrangement already made with others: "We are having dinner."
She _____ 30 next month. :: will be :: is being :: future-simple :: A future fact about age: "She will be 30."
They _____ to Japan next week. :: are flying :: will fly :: present-continuous :: Tickets are booked—it's a scheduled plan: "They are flying."
Don't worry, I _____ you. :: will help :: am helping :: future-simple :: A spontaneous offer made right now: "I will help you."
He _____ the doctor at 3pm. :: is seeing :: will see :: present-continuous :: An appointment that's already made: "He is seeing the doctor."
It _____ rain later, I think. :: will :: is going to :: future-simple :: A prediction based on opinion, not evidence: "It will rain."
We _____ a party on Saturday. :: are having :: will have :: present-continuous :: A planned event with people invited: "We are having a party."
I promise I _____ late. :: won't be :: am not being :: future-simple :: A promise uses "will": "I won't be late."
She _____ her exam results next week. :: will get :: is getting :: future-simple :: An expected future event (not a plan she made): "She will get."

[ROUND 5 - Mixed Tenses: Two Verbs]
Last night, she _____ dinner while he _____ TV. :: was cooking :: is cooking :: past-continuous :: "Last night" is the past, and "while" tells us the cooking was in progress: "She was cooking." :: was watching :: watches :: past-continuous :: "While" = at the same time as her cooking, so this action was in progress too: "He was watching TV."
At 3am last night, I _____ when the phone _____. :: was sleeping :: am sleeping :: past-continuous :: "At 3am last night" is a time in the past, and sleeping goes on for a while: "I was sleeping." :: rang :: rings :: past-simple :: The phone rang once and interrupted the sleeping. A short, finished action uses past simple: "The phone rang."
Every day, he _____ to music while he _____. :: listens :: is listening :: present-simple :: "Every day" is a habit, so we use present simple, not "is listening": "He listens to music." :: works :: is working :: present-simple :: This is part of the same daily habit, so it is present simple too: "...while he works."
Yesterday, she _____ home after she _____ shopping. :: went :: goes :: past-simple :: "Yesterday" is over, so we use past simple: "She went home." :: finished :: finishes :: past-simple :: This also happened yesterday (before she went home), so it is past simple too: "...after she finished shopping."
At noon yesterday, they _____ lunch when I _____. :: were having :: are having :: past-continuous :: "At noon yesterday" is a time in the past, and lunch was in progress then: "They were having lunch." :: arrived :: arrive :: past-simple :: My arrival was one short, finished action in the middle of their lunch: "...when I arrived."
Right now, I _____ coffee and my kids _____ breakfast. :: am drinking :: drink :: present-continuous :: "Right now" means it is happening at this moment: "I am drinking coffee." :: are eating :: eat :: present-continuous :: "Right now" covers the whole sentence, so this is happening at this moment too: "My kids are eating breakfast."
Yesterday, she _____ upset because she _____ bad news that morning. :: was :: is :: past-simple :: "Yesterday" is finished, so her feeling is in the past: "She was upset." :: got :: gets :: past-simple :: "That morning" is in the past (it is the reason she was upset): "...because she got bad news."
Every morning, he _____ to work after he _____ breakfast. :: goes :: went :: present-simple :: "Every morning" is his routine, so we use present simple: "He goes to work." :: eats :: ate :: present-simple :: Breakfast is part of the same daily routine, so it is present simple too: "...after he eats breakfast."
Last Friday, we _____ tired because we _____ all day. :: were :: are :: past-simple :: "Last Friday" is finished, so the feeling is in the past: "We were tired." :: worked :: work :: past-simple :: The reason also happened last Friday, so it is past simple too: "...because we worked all day."
Ten minutes ago, I _____ dinner when you _____ at the door. :: was cooking :: am cooking :: past-continuous :: "Ten minutes ago" is the past, and cooking was in progress then: "I was cooking dinner." :: knocked :: knock :: past-simple :: The knock was one short, finished action that interrupted the cooking: "...when you knocked."

[ROUND 6 - Advanced Tenses]
By this time tomorrow, I _____ on the beach. :: will be lying :: am lying :: future-continuous :: Future continuous for an action in progress at a future time: "I will be lying on the beach."
She _____ Japanese for three years, and she still loves it. :: has been studying :: studied :: present-perfect-continuous :: "For three years" + "still" = it started in the past and continues now: "She has been studying."
By next Friday, they _____ the whole project. :: will have finished :: finished :: future-perfect :: "By next Friday" = completed before a future deadline: "They will have finished."
I _____ to that song since 8am. I can't stop! :: have been listening :: listened :: present-perfect-continuous :: "Since 8am" + "I can't stop" = from the past until now: "I have been listening."
He _____ very tired lately. :: has been :: was :: present-perfect :: "Lately" connects the recent past to now: "He has been tired."
Yesterday, we _____ for two hours when she finally _____. :: had been waiting :: have been waiting :: past-perfect-continuous :: "For two hours" + "when she finally..." = the waiting went on for a long time before another past moment: "We had been waiting." :: arrived :: arrives :: past-simple :: "Arrived" is a single completed action in the past that ended the waiting.
By next year, they _____ here for a decade. :: will have lived :: live :: future-perfect :: "By next year" looks back from a future point: "They will have lived here for a decade."
She _____ about a new job for weeks, but she hasn't applied yet. :: has been thinking :: thinks :: present-perfect-continuous :: "For weeks" + "hasn't... yet" = it started in the past and is still going: "She has been thinking."
The company _____ since 1990. :: has existed :: existed :: present-perfect :: "Since 1990" means from then until now: "The company has existed."
I _____ since 7am, so I'm exhausted now. :: have been working :: worked :: present-perfect-continuous :: "Since 7am" + "now" = from the past until this moment: "I have been working."
By the time you _____ tonight, I _____ dinner. :: arrive :: will arrive :: present-simple :: After "by the time," we use present simple for the future event. :: will have finished :: am finishing :: future-perfect :: The dinner will be complete before you arrive: "I will have finished."`;

async function importGame() {
  try {
    console.log('🎮 Starting "Pick the Word That Sounds Right" game import...\n');
    validateGameContent(gameContent);
    console.log('✓ Content validation passed (no duplicate options)\n');

    const teacher = await prisma.user.findFirst({
      where: { role: 'teacher' }
    });

    if (!teacher) {
      console.error('❌ No teacher account found. Please create a teacher account first.');
      process.exit(1);
    }

    console.log(`✓ Found teacher: ${teacher.name || teacher.username}\n`);

    const activityId = 'verb-sounds-right-quiz-1-7';

    const existing = await prisma.activity.findUnique({
      where: { id: activityId }
    });

    const data = {
      title: 'Pick the Word That Sounds Right',
      description: 'Practice verbs from Quizzes 1–7 across all tenses. Choose what sounds right in each sentence—trust your ear!',
      content: gameContent,
      type: 'game',
      category: 'games',
      level: 'intermediate',
      ui: 'matching',
    };

    if (existing) {
      await prisma.activity.update({
        where: { id: activityId },
        data: { ...data, updatedAt: new Date() }
      });
      console.log('⚠️  Activity already exists. Updated content.\n');
    } else {
      await prisma.activity.create({
        data: {
          id: activityId,
          ...data,
          createdBy: teacher.id
        }
      });
      console.log('✅ Activity created successfully!\n');
    }

    // Count questions (each blank counts)
    const blankCount = (gameContent.match(/_____/g) || []).length;
    const roundCount = (gameContent.match(/\[ROUND/g) || []).length;

    console.log('📊 Import Summary:');
    console.log(`   Activity ID: ${activityId}`);
    console.log(`   Type: game (verb sounds right)`);
    console.log(`   Category: games`);
    console.log(`   Level: intermediate`);
    console.log(`   Rounds: ${roundCount}`);
    console.log(`   Blanks to fill: ${blankCount}`);
    console.log('\n📝 Tenses covered:');
    console.log('   • Present simple, Present continuous, Present perfect');
    console.log('   • Past simple, Past continuous');
    console.log('   • Future simple, Future continuous');
    console.log('\n🔗 Access at: /activity/verb-sounds-right-quiz-1-7');
    console.log('\n✨ Import complete!\n');
  } catch (error) {
    console.error('❌ Error during import:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

importGame()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('💥 Import failed:', error);
    process.exit(1);
  });
