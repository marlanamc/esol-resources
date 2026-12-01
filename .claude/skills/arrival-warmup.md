# ESOL Arrival Warm-Up Generator

Generate a quick "do this the moment you sit down" warm-up. This is NOT the
same as `/warmup` (that's the fuller 15-20 minute Part A/B/C lesson warmup).
This one is a short, silent, heads-down task (5-10 min) students start on
their own while the teacher takes attendance — typically 2 short tasks,
e.g. a fill-in-the-blank exercise and a find-the-errors dialogue.

**Every arrival warmup produces TWO HTML files from the same content:**
1. **Print** — 2 identical copies side by side on one landscape sheet, cut
   down the middle, so one printout = two students' worth of paper.
2. **Classroom** — 1 copy, portrait, full page, for assigning digitally
   (Google Classroom) or printing single copies. More generous spacing
   since it isn't sharing a sheet with a second copy.

Both share the same content and section markup; only the outer layout
(two-up landscape vs. single-copy portrait) and type scale differ.

## When to Use

Use `/arrival-warmup` when:
- The user says "make an arrival warmup" / "day warmup" / "start when you
  arrive" worksheet for a specific day/topic
- Converting one of the old one-off `tmp/pdfs/build-*.py` reportlab scripts
  to the standard HTML format

## Keep It Varied — Don't Let Students Get Bored

Students see one of these every class. If the task shapes repeat too
often, it stops being "fun and interesting" and becomes a worn drill.
Before building a new day's warmup:

- **Check what the last few days used** (open the neighboring files in
  `print/` or `classroom/`) and deliberately pick a *different* pair of
  task shapes. Formats already used as of Week 5: matching-grid (Wk1D1),
  open sentence-completion (Wk1D1), fill-in-the-blank with word bank
  (Wk1D2), find-the-errors dialogue (Wk1D2, Wk3D2), letter-scramble
  (Wk2D1), sort-into-boxes (Wk2D1 3 boxes, Wk5D2 do/make 2 boxes),
  odd-one-out (Wk3D1), label-the-part-of-speech (Wk3D1), mini crossword
  (Wk3D2), complete-the-verb-chart V1/V2/V3 (Wk4D1), rewrite-in-the-past
  transformation (Wk4D1), circle-the-correct-form (Wk4D2), two-truths-
  and-a-lie (Wk4D2), to-do-list checkmarks to sentences (Wk5D1),
  write-the-question-word (Wk5D1), partner-interview prompts (Wk5D2),
  Have-you-ever-or-Did-you circle (Wk9D1).
  Still unused and available: riddles ("What word am I?"), true-or-false,
  sentence-unscramble, mini crossword, would-you-rather with a reason,
  story-ordering, dictation.
- **No word searches.** Marlie finds them a waste of class time. Use a
  mini crossword with sentence clues instead (reference:
  `week9-day2-2026-11-12.html`, 4 words, word bank with one extra word).
- **Tie the format to what's pedagogically live that week when possible**
  — e.g. a parts-of-speech week suggests a sort/categorize task; a verb-
  tense week suggests an error-hunt or transformation task. This makes
  the warmup feel like a preview/rehearsal of the week's real lesson
  instead of a generic drill, which is more engaging on its own.
- **Add a short "Bonus round"** for fast finishers when the two main
  tasks don't fill the page — a one- or two-line writing prompt using
  today's words (see template). This both uses leftover space
  purposefully (see the layout note below) and keeps quick finishers
  engaged instead of sitting idle.
- Keep the tone light — footer lines, subtitles, and task names can have
  personality ("Word Detective Challenge", "Crack the code") as long as
  they're still plain black text.

## Hard Requirements

- **Black and white only.** No color anywhere (text, borders, backgrounds).
  This prints cheaply and photocopies cleanly.
- **Two-up landscape, cut in half.** One printed sheet = two identical
  student copies, divided by a dashed vertical cut line. This halves paper
  cost — never break this layout.
- **Font: Atkinson Hyperlegible**, loaded from the local font files in
  `FY27/worksheets/warmups/fonts/` via `@font-face` (never Google Fonts:
  headless Chrome sometimes prints before the web font arrives and the
  whole PDF silently comes out in Arial). Check with
  `pdffonts file.pdf` that AtkinsonHyperlegible is embedded; a little
  Arial is fine, since it only covers symbols like arrows and check marks. It's designed for readability at small sizes, which
  matters since two copies share one landscape sheet.
- **Let CSS flow decide spacing — never hand-place content with fixed
  pixel/point coordinates.** A hardcoded coordinate layout (the old
  reportlab approach) produces dead gaps wherever content is shorter than
  the space reserved for it, and cramped spacing wherever it's longer.
  Flexbox/normal document flow avoids both failure modes for free.
- **Any single fixed-height container is a bug**, except pinning the
  closing "Finished? ..." line to the bottom of the page via
  `margin-top: auto` inside a full-height flex column — that's the ONE
  place leftover space is allowed to collect, so it never appears as a
  surprise gap in the middle of the page.
- **Give real room to write** wherever the task requires it:
  - Fill-in-the-blank: the blank line itself is the writing space.
  - Find-the-errors: students must write a correction *above* the flawed
    word, so each dialogue line needs visible margin-top (roughly 12px in
    the print two-up, ~17px in the roomier classroom single-copy) — not
    just line-height between lines of body text.
- **Budget for one page.** At the sizes/margins in the template below, a
  6-item fill-in-the-blank task plus a 9-line dialogue just fits one
  landscape half-sheet. If a topic needs more items, either trim the
  other task or shrink the base font-size slightly (don't blow past one
  page — check the rendered page count, not just how it looks on screen).
- **When a page is close but still overflows after a margin trim that
  should have been enough, measure instead of guessing.** Render with
  Playwright and read `document.querySelector('.copy').scrollHeight` via
  `page.evaluate()`, then compare it to the actual page budget: portrait
  Letter is 11in × 96dpi = 1056px tall; the print two-up's `min-height`
  (usually 8.1in) × 96dpi is its budget. A page that's only ~10-20px over
  can look identical across several "should have fixed it" edits — at
  that point a small `line-height` reduction (e.g. 1.5 → 1.42) closes the
  gap faster than chasing individual margins one at a time.
- **Vary spacing by relationship, not uniformly.** The gap between two
  sections (`.task` margin-bottom) must be visibly larger than the gap
  between items inside a list or dialogue — if every margin on the page
  is within a couple px of every other one, sections stop reading as
  distinct groups. When trimming margins to fit one page, trim the
  tight/related-item gaps first and preserve the bigger section-level gap.

## Content Guidelines

- **Mix in negatives and questions.** Every sentence task needs some of
  each, not only affirmative statements. In an 8-item "Use the right
  form": about 2 negatives (*didn't / doesn't* + V1, *haven't* + V3) and
  2 questions (*Did you…? / Have you…?*). In "Fix the mistakes", hide
  some errors inside negatives and questions (*didn't sent*, *is he say*).
  In "Bonus: Your turn", mark one prompt **+ not** and one **?**.
- **Sound tasks must need listening.** Never ask students to "circle the
  letter you hear" for a word they can read. That is a spelling task.
  Use minimal pairs in a sentence where meaning picks the word ("My dog
  is sick. I need to call the (bet / vet).") or words whose spelling
  tricks you (*busy*, *women* = short i).
- **Learner-sized writing only.** Don't ask for an open message or
  letter on an arrival warm-up (e.g. "write to a city official"). Give
  concrete sentences to complete instead.
- **Check counts.** If the instruction says "Find 5 errors", count them.
- **Week 8 onward (Thursday-teach rhythm):** grammar on a warm-up is the
  grammar taught the Thursday *before*, not the course-map week's own
  guide. Vocab and the verb back stay with the calendar week. The one
  exception is the Thursday "Sneak peek" (Task 5, below), which previews
  the grammar starting that night. Rhythm: Thursday starts it, Tuesday
  stations practice it, the next Thursday's quiz tests it.
- **"Finished?" line goes at the end of page 2** (back), one short line.
  Tuesday: "Finished early? Review Word Lab and Vocab in My ESOL App."
  Thursday: "Finished? Week N Quiz opens at 6 p.m. in My ESOL App. Due
  Tuesday, …". The front footer just says "Turn over for page 2 →".

- **Word banks / answer lists must be scrambled**, never left in the same
  order as the sentences/items they answer. Pick a derangement (no word in
  its own answer slot) — don't just alphabetize, since that can coincide
  with the answer order for one or more words.
- **Don't force manual line breaks in sentences.** Write each sentence as
  one continuous string and let the browser wrap it — this uses the full
  column width instead of an arbitrarily short second line.
- **Always include a one-line worked example** for any task whose
  annotation convention (circling, carets, etc.) isn't self-evident from
  the instruction line alone.
- 5-9 items per task is typical; keep total content short enough to fit
  one half-sheet without shrinking type below the accessibility floor
  (12px print / 15px classroom small print) — trim content instead.
- **Task-specific markup is expected to change task to task** — e.g. a
  word-scramble list, a 3-column sort-into-boxes grid, or a dialogue
  block are all fine as their own CSS classes (see the Week 2 Day 1
  files for a scramble-list + sort-boxes example). Reuse `.word-bank`
  for any bordered word-pool box, `.blank` for any inline write-in line,
  a `.bonus-line` (a bare `border-bottom` rule, no fixed width) for
  bonus/writing-prompt lines, and `.ideas` for a suggested-words hint
  under a writing prompt — don't reinvent those four.
- **Word search grids** (old Week 4 Day 1, still in git at commit 6885e638): build as an HTML `<table>`
  with one letter per `<td>`, monospace font, fixed cell width/height.
  Place the target words first (across or down), then fill every
  remaining cell with a plausible-looking filler letter — after placing
  words, re-read each filler row/column and confirm it doesn't
  accidentally spell another real word. Keep a plain-text word list
  below the grid.
- **Sequencing tasks** (old Week 4 Day 2, same commit): give a short blank *before*
  each lettered item (a narrow `.seq-blank`-style modifier of `.blank`,
  ~1.6-1.8em wide) for students to write the order number, and shuffle
  the displayed lettered order so it's a genuine derangement against the
  correct 1-N sequence (no letter's display position equals its correct
  number).

## Back Side: Verb Forms of the Week (Week 5 onward)

From Week 5 Day 1 on, every warmup gets a **second page printed on the
back**: a verb-forms chart plus a short fill-in-the-blank practice. The
front stays exactly as described above (one page); the back is page 2.
Reference implementation: `FY27/worksheets/warmups/{print,classroom}/week5-day1-2026-10-13.html`.

- **Which verbs:** the verbs being tested on **that week's quiz** — NOT the
  weekly vocab list (Week 5 = just *do* and *make*). If it isn't clear
  which verbs the quiz tests, ask the user before building.
- **Quiz name:** call it **"Week X Quiz"**, the way the app shows it, never
  "Quiz 3" or "Weekly Quiz 3". The internal `verb-quiz-N` number doesn't match
  the week (verb-quiz-7 is the Week 7 Quiz, verb-quiz-4 is Week 8). Take the
  name from the quiz title in `src/content/quizzes/weekly-quizzes.json`, the
  part before the colon.
- **Day 1 (Tuesday) and Day 2 (Thursday) build in difficulty** — same
  verbs, never the same page twice:
  - **Day 1 = recognize.** Task 3 chart ("Use your reference sheet if
    you need help") + Task 4 "Use the right form" fill-in-the-blanks
    (details below). Reference: `week5-day1-2026-10-13.html`.
  - **Day 2 = produce** (quiz day). Task 3 "Verb forms from memory" —
    same blank chart, but fill it in *from memory*, then check with the
    reference sheet. Task 4 "Fix the mistakes" — 6 sentences, each with
    exactly one wrong verb form (wrong tense for the clue word, or an
    overregularized form like *doed*); students cross it out and write
    the correct form after `&rarr; <span class="blank"></span>`. Not
    telling them which word is wrong is the point, so do NOT underline
    it; a one-line `<s>`-strikethrough worked example is fine since the
    cross-out convention is new. Task 5 "Bonus: Your turn" — 3 prompts
    (clue + verb, e.g. **Last weekend** + do), each followed by a
    `.bonus-line`, for a true sentence about themselves. Put a
    `<p class="ideas">Ideas: … &middot; …</p>` line between each prompt
    and its `.bonus-line`, with 3-4 nouns/phrases that collocate with that
    verb (*breakfast · coffee · my bed* for make). Never write full
    sentences there. Students had the grammar but got stuck finding a
    noun (Wk5D2: "I made the food" for *breakfast*). Classroom: 15px
    italic on its own line. Print: 12px, `display: inline` on the prompt
    line (its own line pushes the 2-up onto a third page). Keep the
    print hint short enough not to wrap. Reference:
    `week5-day2-2026-10-15.html`.
  - **Week 8 onward, Thursday Task 5 is "Sneak peek: tonight's lesson"**
    instead of "Bonus: Your turn". New grammar starts that Thursday night
    (the course-map week's own grammar guide), so the warm-up gives a
    2-minute preview and the teacher can say "you already saw this." Keep
    it **noticing only**, never production: students haven't been taught
    it yet and do the warm-up alone. Format: one instruction line
    ("Tonight we start **can, should, must**. …"), one `.ideas` hint that
    gives away the rule or the answer choices (scrambled, no item in its
    own slot), then `<ol class="peek">` with 3 one-line items. Each item
    is a circle-one `(a / b)` choice, a short `.blank`, or a write-the-
    letter match, and the context must give away the answer (*than* →
    comparative, *3 years* → *for*). Make one item a negative or a
    question. Link it to the class pocket verb book when it fits ("Look
    at card 7"). Skip it if there's no Thursday class that week.
    Reference: `week8-day2-2026-11-05.html`, `week12-day2-2026-12-03.html`.
  - **Week 8 onward, Tuesday is a station day.** The Tuesday warm-up is
    Station 1 (WARM-UP, 25 min, self-run) inside that week's stapled
    station packet (model: `FY27/worksheets/stations/week08/`), not a
    2-up arrival sheet. Station 1 always ends with **"Bonus: Your turn"**
    (same format as above: 3 prompts, one + not, one ?, `.ideas` hints,
    write-on lines) using the grammar from last Thursday and this week's
    quiz verbs. Marlana chose this split: Thursday gets the Sneak peek,
    Tuesday gets the sentence writing, because Station 1 has time for it.
    The older Week 9-14 Tuesday files in `warmups/` are drafts to build
    Station 1 from.
  - **Week with only one class** (e.g. Week 11 before Thanksgiving, Week 15
    before Winter Break): use the Day 1 chart ("Use your reference
    sheet") + 6 "Use the right form" items + the Day 2 "Bonus: Your turn"
    with ideas. Reference: `week11-day1-2026-11-24.html`.
  - **Week with no quiz** (Week 14): review 3 recent quiz verbs that fit
    the week's theme (Week 14 econ news = buy / sell / spend), same Day 1
    / Day 2 build. Say "review" in the subtitle, not "on this week's quiz".
  - **Keep fix-the-mistakes and bonus lines short.** Present-perfect items
    already wrap because of the label, so the other sentences need to
    fit on one line (about 40 characters of text), or the classroom
    back runs onto a third page.
  - Connecting sentences (and / but / because) is a later-week stretch
    once verb forms are solid — don't stack it on the same week.
- **Task numbering continues from the front** (front has 1 & 2, back has
  3 & 4). Same header row/h1/date as the front; subtitle says it's the
  back side and to keep the chart in their binder.
- **Task 3 — the chart:** columns `V1 | V1-s | V-ing | V2 | V3`, each
  header with a small italic sub-label (base / he / she / it / -ing /
  past / past participle). Only the V1 column is printed (bold); every
  other cell is blank for students to fill in. **No example row** —
  students already practiced the chart format. Give rows generous height
  for large handwriting.
- **Task 4 — "Use the right form":** 6-8 fill-in-the-blanks, mixed across
  the chart's verbs and columns so every column gets used. Each item
  has a **bold time-clue word** (Every morning / Right now / Yesterday /
  Last night / every Saturday / has / Have) and the base verb in
  parentheses at the end. Use real-life collocations (make the bed, do
  the dishes, make an appointment). Present-perfect items (has/have +
  V3) get a `(Present Perfect Tense)` label after the verb hint, wrapped
  in `<span style="white-space: nowrap;">` so it never splits across lines.
- **Print layout:** still two-up landscape with the same dashed cut line —
  both halves identical, so a left/right swap on duplex doesn't matter.
  Tell the user to print double-sided, **flip on short edge**.
- **Classroom layout:** a second portrait page (`.copy.back`).
- **The front must still fit on exactly one page.** If the front spills
  even its footer line onto a new page, the back lands on the wrong sheet
  when printed double-sided — always check the PDF is exactly 2 pages.

Print CSS (add above `@media print`) and markup — wrap two identical
`.copy` blocks in a second `.page`, after the front `.page`:

```css
  /* Back side: verb-forms chart + practice. Same 2-up cut line as the front. */
  .page.back { break-before: page; }
  .page.back .copy { padding: 0.25in 0.25in; }
  .forms-chart { border-collapse: collapse; width: 100%; table-layout: fixed; }
  .forms-chart th, .forms-chart td { border: 1.5px solid #000; text-align: center; font-size: 16px; }
  .forms-chart th { padding: 3px 2px; border-bottom: 3px solid #000; line-height: 1.15; }
  .forms-chart th small { display: block; font-size: 12px; font-weight: normal; font-style: italic; }
  .forms-chart td { height: 0.5in; }
  .forms-chart td.base { font-weight: bold; }
```

Classroom CSS — same rules but `font-size: 19px` / `15px` for the sub-label,
`td { height: 0.62in; }`, plus:

```css
  .copy.back { break-before: page; padding-top: 0.4in; padding-bottom: 0.3in; }
  @media screen { .copy.back { border-top: 2px dashed #000; margin-top: 0.3in; } }
```

```html
  <div class="page back">
    <div class="copy">
      <!-- header-row + subtitle, same as the front -->
      <section class="task">
        <div class="task-title">3&ensp;Verb forms of the week</div>
        <p class="task-instructions">Write the other forms of <b>do</b> and <b>make</b>. Use your reference sheet if you need help.</p>
        <table class="forms-chart">
          <tr><th>V1<small>base</small></th><th>V1-s<small>he / she / it</small></th><th>V-ing<small>-ing</small></th><th>V2<small>past</small></th><th>V3<small>past participle</small></th></tr>
          <tr><td class="base">do</td><td></td><td></td><td></td><td></td></tr>
          <tr><td class="base">make</td><td></td><td></td><td></td><td></td></tr>
        </table>
      </section>
      <section class="task">
        <div class="task-title">4&ensp;Use the right form</div>
        <p class="task-instructions">Look at the <b>bold</b> clue words. Write the correct form of <b>do</b> or <b>make</b>. Use your chart.</p>
        <ol class="item-list">
          <li><b class="n">1.</b> <b>Every morning</b>, my son <span class="blank verb"></span> his bed. (make)</li>
          <!-- ... -->
        </ol>
      </section>
    </div>
    <div class="copy"><!-- identical copy --></div>
  </div>
```

Give the user an answer key for Task 4 in the chat (not on the page).

## Input Sources

- Ask the user for the day's topic/sentences if not provided, or adapt
  from an existing `tmp/pdfs/build-*.py` script being converted.

## Output Format & Naming

Current-year warmups live under a fiscal/school-year folder, e.g. `FY27`
(check the repo root for the current one — a new year starts a new
top-level `FY[YY]/` folder). Save both variants there, same filename in
each subfolder (the folder name is what tells them apart, so the filename
doesn't need to repeat "print"/"classroom" or the year):

```
FY27/worksheets/warmups/print/week[N]-day[M]-[YYYY-MM-DD].html
FY27/worksheets/warmups/classroom/week[N]-day[M]-[YYYY-MM-DD].html
```

If the warmup isn't tied to a specific course week/day, fall back to
`[topic]-[YYYY-MM-DD].html`.

**Filename vs. on-page title:** the filename uses `day[M]` (stable,
sortable). The on-page `<h1>` uses the actual weekday name instead —
`Warm-Up: Week [N], [Weekday]` — since this class meets Tuesday/Thursday,
so Day 1 = Tuesday and Day 2 = Thursday. Work out the weekday from the
date, don't hardcode the Day-1/Day-2 mapping if the class schedule ever
changes.

**Archiving a school year:** when a new school year starts, move the
entire previous year's folder wholesale, e.g. `git mv FY26 archive/FY26`
or just leave last year's `FY26/` folder in place and start a fresh
`FY27/` — don't mix years' content inside one folder tree.

## HTML Template — Print (two-up landscape)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>[TOPIC] Arrival Warm-Up</title>
<style>
  @font-face { font-family: "Atkinson Hyperlegible"; src: url("../fonts/AtkinsonHyperlegible-Regular.ttf"); font-weight: 400; font-style: normal; }
  @font-face { font-family: "Atkinson Hyperlegible"; src: url("../fonts/AtkinsonHyperlegible-Bold.ttf"); font-weight: 700; font-style: normal; }
  @font-face { font-family: "Atkinson Hyperlegible"; src: url("../fonts/AtkinsonHyperlegible-Italic.ttf"); font-weight: 400; font-style: italic; }
  @font-face { font-family: "Atkinson Hyperlegible"; src: url("../fonts/AtkinsonHyperlegible-BoldItalic.ttf"); font-weight: 700; font-style: italic; }
</style>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
    color: #000;
    background: #fff;
    font-size: 16px;
    line-height: 1.4;
  }

  .page {
    display: flex;
    width: 100%;
  }

  .copy {
    width: 50%;
    height: 100vh;
    padding: 0.3in 0.35in;
    display: flex;
    flex-direction: column;
  }

  .copy:first-child {
    border-right: 1.5px dashed #000;
  }

  /* Type scale: 24 / 20 / 16 / 12 — each step ~1.25x the next. Don't let
     sizes cluster within a point of each other (that reads as flat/no
     hierarchy) — h1, task-title, body text, and small print should each
     look like a distinct tier at a glance. This is an accessibility floor
     (elderly/low-vision students) — don't go smaller than this. */
  .header-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 2px solid #000;
    padding-bottom: 5px;
    margin-bottom: 8px;
  }

  h1 {
    font-size: 24px;
  }

  .date {
    font-size: 12px;
    font-weight: normal;
    white-space: nowrap;
  }

  .subtitle {
    font-size: 12px;
    margin-bottom: 10px;
  }

  /* Section-level gap (.task) is deliberately much larger than the tight,
     related-item gaps below (list items, dialogue lines) — otherwise
     every gap on the page reads as the same uniform rhythm and sections
     stop feeling like distinct groups. */
  .task { margin-bottom: 17px; }

  .task-title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 5px;
  }

  .task-instructions {
    font-size: 12px;
    margin-bottom: 6px;
  }

  .task-example {
    font-size: 12px;
    margin-bottom: 6px;
  }

  .word-bank {
    border: 1px solid #000;
    text-align: center;
    font-weight: bold;
    font-size: 16px;
    padding: 5px 10px;
    margin-bottom: 7px;
    letter-spacing: 0.3px;
  }

  .fill-blank-list { list-style: none; }
  .fill-blank-list li {
    margin-bottom: 6px;
    font-size: 16px;
  }
  .fill-blank-list li b { margin-right: 6px; }

  .blank {
    display: inline-block;
    border-bottom: 1.5px solid #000;
    width: 5.5em;
    margin: 0 2px;
  }

  .dialogue p {
    margin-top: 12px;
    font-size: 16px;
  }
  .dialogue p:first-child { margin-top: 0; }
  .dialogue .speaker { font-weight: bold; margin-right: 6px; }

  .footer-note {
    margin-top: auto;
    padding-top: 8px;
    font-size: 12px;
  }

  @media print {
    @page { size: letter landscape; margin: 0; }
    body { background: #fff; }
    /* 8.1in, not the full 8.5in page height: leaves a small safety margin
       for real printers' unprintable edge, while still pinning the
       footer close to the bottom via margin-top: auto instead of
       stranding it mid-page with a big empty band below it. */
    .copy { height: auto; min-height: 8.1in; }
  }
</style>
</head>
<body>
  <div class="page">
    <!-- Duplicate this .copy block a second time, identical content, for the two-up cut layout -->
    <div class="copy">
      <div class="header-row">
        <h1>Warm-Up: Week [N], [Weekday]</h1>
        <span class="date">[M/D/YY]</span>
      </div>
      <div class="subtitle">[optional one-line context]</div>

      <section class="task">
        <div class="task-title">1&ensp;Complete the sentences</div>
        <p class="task-instructions">Use every word once. Change the verb form if needed.</p>
        <div class="word-bank">[word2] &middot; [word5] &middot; [word6] &middot; [word1] &middot; [word4] &middot; [word3]</div>
        <ol class="fill-blank-list">
          <li><b>1.</b> [Full sentence with a <span class="blank"></span> in place of the missing word].</li>
          <!-- Repeat for 5-9 items. Write each as ONE string; do not pre-split lines. -->
        </ol>
      </section>

      <section class="task">
        <div class="task-title">2&ensp;Find the errors</div>
        <p class="task-instructions">Find [N] errors. Circle wrong words; use ^ for a missing helping verb.</p>
        <p class="task-example"><b>Example:</b> She go to work early. &rarr; circle "go" and write "goes" above it.</p>
        <div class="dialogue">
          <p><span class="speaker">[Name]:</span> [line]</p>
          <!-- Repeat for each dialogue turn -->
        </div>
      </section>

      <p class="footer-note">Finished? [next instruction, e.g. rewrite corrected lines in your notebook].</p>
    </div>
  </div>
</body>
</html>
```

## HTML Template — Classroom (single copy, portrait)

Same section markup as the print template, dropped into a single-column
portrait page with a larger type scale (no need to conserve half a
landscape sheet). Key CSS differences from the print template above:

```css
body {
  font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
  color: #000;
  background: #fff;
  font-size: 19px;
  line-height: 1.5;
}

.copy {
  max-width: 7.5in;
  margin: 0 auto;
  padding: 0.6in 0.5in;
  /* no border-right, no height: 100vh / flex column — footer just flows */
}

/* Type scale: 30 / 24 / 19 / 15 — each step >=1.25x the next, checked at
   the smallest gap too (19/15 = 1.27, not just the bigger gaps above it).
   Don't let sizes cluster close enough to blur into one tier. This is an
   accessibility floor (elderly/low-vision students) — don't go smaller. */
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 2px solid #000;
  padding-bottom: 7px;
  margin-bottom: 16px;
}
h1 { font-size: 30px; }
.date { font-size: 15px; font-weight: normal; white-space: nowrap; }
.task { margin-bottom: 18px; }
.task-title { font-size: 24px; margin-bottom: 8px; }
.task-instructions { font-size: 15px; margin-bottom: 10px; }
.task-example { font-size: 15px; margin-bottom: 10px; }
.word-bank { font-size: 19px; padding: 8px 12px; margin-bottom: 14px; }
.fill-blank-list li { font-size: 19px; margin-bottom: 12px; }
.dialogue p { font-size: 19px; margin-top: 17px; }
.footer-note { margin-top: 18px; font-size: 15px; font-style: italic; }

@media print {
  @page { size: letter portrait; margin: 0; }
  body { background: #fff; }
}
```

Body markup is just one `.copy` block (no duplicate, no `.page` wrapper,
no dashed divider) — the same `<section class="task">...</section>` and
`<div class="dialogue">...</div>` content as the print version, pasted once.

## Verification

After generating both files:
1. Open each file directly in a browser (or via a headless screenshot).
2. Print preview (Cmd+P) each — the print variant should be exactly one
   landscape page with the dashed cut line centered and both copies
   identical; the classroom variant should be one portrait page. With the
   verb-forms back side (Week 5 on), each variant is **exactly two**
   pages: front on page 1, back on page 2 — nothing spilling between.
3. Confirm there's no large dead gap between sections in either — if
   there is, it means a fixed height/coordinate crept in; switch that
   spot back to natural flow.
4. Confirm the find-the-errors lines have visible room above them to
   write a correction, in both variants.
