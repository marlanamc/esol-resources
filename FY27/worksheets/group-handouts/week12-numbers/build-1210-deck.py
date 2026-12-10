#!/usr/bin/env python3
"""Thursday 12/10 class deck: warm-up answers, Week 12 images, reminders,
a big-number + year review, then the numbers deck from Part 11 (order words) to the end,
the Price Game, and the Week 13 Quiz.

Usage: build-1210-deck.py OUT_DIR TOP_LEARNERS_URL PRACTICE_STARS_URL
Writes OUT_DIR/project/{deck.json,deck.css,slides/*.html}.
"""
import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("bn", HERE / "build-numbers.py")
bn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bn)
words, year_words = bn.words, bn.year_words

ROOT = Path(sys.argv[1])
TOP_URL, STARS_URL = sys.argv[2], sys.argv[3]
(ROOT / "project/slides").mkdir(parents=True, exist_ok=True)

# Build the full numbers deck in a temp dir and keep Part 11 (order words) to the end.
tmp = Path(tempfile.mkdtemp())
subprocess.run([sys.executable, str(HERE / "build-numbers-deck.py"), str(tmp)], check=True, capture_output=True)
num_order = json.loads((tmp / "project/deck.json").read_text())["order"]
KEEP = num_order[num_order.index("ordinals"):]
CSS = (tmp / "project/deck.css").read_text() + """
.dots { display: grid; grid-template-columns: repeat(10, 64px); gap: 20px; }
.dot { width: 64px; height: 64px; border-radius: 999px; border: 5px dashed #c9c2ad; }
.dot.done { background: #047857; border: 5px solid #047857; }
.chart { display: grid; grid-template-columns: 1.1fr 1fr 1fr 1.2fr 1fr 1fr; gap: 12px 16px; }
.chart p { font-size: 40px; }
.chart .h { font-size: 28px; font-weight: 700; color: var(--ink-soft); }
.chart .v { font-weight: 700; }
.line-pill { display: inline-block; background: #003da5; color: #fff; border-radius: 999px; padding: 6px 28px; font-weight: 700; }
"""

SLIDES = []


def slide(sid, body, notes, cls="", trans=""):
    c = f' class="{cls}"' if cls else ""
    t = f' data-transition="{trans}"' if trans else ""
    SLIDES.append((sid, f'<section id="{sid}"{c}{t}>\n{body}\n<aside>{notes}</aside>\n</section>\n'))


def head(eyebrow, title):
    return f'<p class="eyebrow">{eyebrow}</p>\n<h2>{title}</h2>'


def rows(items, tight=False):
    t = " tight" if tight else ""
    return '<div style="display:flex;flex-direction:column;gap:0">' + "".join(
        f'<div class="row{t}"><p class="n">{i}</p><p class="q">{q}</p><p class="a slot fragment">{a}</p></div>'
        for i, (q, a) in enumerate(items, 1)) + "</div>"


# ------------------------------------------------------------------ cover + warm-up answers
slide("cover", """<p class="eyebrow rise" style="--i:0">WEEK 13 · THURSDAY, DEC. 10</p>
<h1 class="rise" style="--i:1">Numbers, Part 2</h1>
<p class="sub rise" style="--i:2">Review big numbers and years.</p>
<p class="sub rise" style="--i:3">Finish the worksheet. Then: the Price Game.</p>""",
      "Tonight: warm-up answers, last week's stars, three reminders, a quick big-number + year check, "
      "then numbers worksheet Parts 11 to 20, Number Tower, and the Price Game.", cls="dark", trans="fade")

slide("wu-1", head("WARM-UP · PART 1 · ANSWERS", "Read the words. Write the number.") + rows([
    ("fourteen ninety-nine", "$14.99"),
    ("eight oh five", "$8.05"),
    ("seven hundred twenty dollars", "$720"),
    ("three thousand five hundred dollars", "$3,500"),
    ("sixty-five thousand dollars", "$65,000"),
    ("nineteen ninety-nine (a year)", "1999"),
    ("December tenth (a date)", "12/10 · Dec. 10"),
], tight=True),
      "Before each click, a student reads the words out loud and says the number. "
      "Watch for: 8.05 written as 8.50; a comma in 1999; 3,500 written as 3,000,500.")

slide("wu-2", head("WARM-UP · PART 2 · ANSWERS", "Find 4 errors") + """
<div style="display:flex;flex-direction:column;gap:28px">
<p><b>Ana:</b> Have you ever <span class="x">open</span> <b class="k fragment">opened</b> a bank account?</p>
<p><b>Luis:</b> Yes. You must <span class="x">to</span> bring your ID. <span class="small fragment">(must + V1, no "to")</span></p>
<p><b>Ana:</b> If I <span class="x">will go</span> <b class="k fragment">go</b> tomorrow, will you come with me?</p>
<p><b>Luis:</b> Sure! I have just <span class="x">finish</span> <b class="k fragment">finished</b> my shift, so I can go.</p>
</div>""",
      "Ask the class to find each error first, then click. "
      "1. have + V3: opened. 2. must + V1: must bring. 3. If + V1, will + V1: If I go. 4. have just + V3: finished.", cls="alt")

slide("wu-3", head("WARM-UP · PARTS 3 + 4 · ANSWERS", "buy · sell") + """
<div class="chart">
<p class="h">V1</p><p class="h">V1-s</p><p class="h">V-ing</p><p class="h">V2</p><p class="h">V3</p><p></p>
<p class="v">buy</p><p class="slot fragment">buys</p><p class="slot fragment">buying</p><p class="slot fragment">bought</p><p class="slot fragment">bought</p><p></p>
<p class="v">sell</p><p class="slot fragment">sells</p><p class="slot fragment">selling</p><p class="slot fragment">sold</p><p class="slot fragment">sold</p><p></p>
</div>
<div class="grid3" style="margin-top:12px">
<div class="card"><p class="def">1. Last Saturday</p><p class="ans slot fragment">sold</p></div>
<div class="card"><p class="def">2. Right now</p><p class="ans slot fragment">is buying</p></div>
<div class="card"><p class="def">3. didn't</p><p class="ans slot fragment">buy</p></div>
<div class="card"><p class="def">4. has … this month</p><p class="ans slot fragment">bought</p></div>
<div class="card"><p class="def">5. Have you …</p><p class="ans slot fragment">sold</p></div>
<div class="card"><p class="def">6. every day</p><p class="ans slot fragment">sells</p></div>
</div>""",
      "Chart first (8 clicks), then Rosa's story (6 clicks). For each story blank, point to the bold clue word: "
      "Last Saturday = V2, Right now = is + V-ing, didn't + V1, has + V3, Have you + V3, every day + he/she = V1-s. "
      "Sneak peek answers (Part 5), if anyone asks: for, since, for.")

# ------------------------------------------------------------------ Week 12 stars
slide("top-learners", f'<img src="{TOP_URL}" alt="Week 12 Top Learners" style="width:1920px;height:1080px;object-fit:contain">',
      "Week 12 Top Learners (Nov 30 to Dec 6): Nuvia 451, Fredy T 357, Mirna 353, Roman 276, Sandra 128, Marinela 95. Clap for them!",
      cls="dark", trans="fade")
SLIDES[-1] = (SLIDES[-1][0], SLIDES[-1][1].replace('class="dark"', 'class="dark" style="padding:0;gap:0"'))
slide("practice-stars", f'<img src="{STARS_URL}" alt="Week 12 Practice Stars" style="width:1920px;height:1080px;object-fit:contain">',
      "Week 12 Practice Stars: only two people logged home practice last week. Nuvia: 4 days. Marinela: 1 day. "
      "Use it as a nudge: tap Log on the My practice week card any day you practice at home.",
      cls="dark", trans="fade")
SLIDES[-1] = (SLIDES[-1][0], SLIDES[-1][1].replace('class="dark"', 'class="dark" style="padding:0;gap:0"'))

# ------------------------------------------------------------------ reminders
slide("party", """<p class="eyebrow rise" style="--i:0">NEXT TUESDAY · DEC. 15</p>
<h1 class="rise" style="--i:1">Class party! 🎉</h1>
<p class="sub rise" style="--i:2">Tuesday, December 15th. See you there!</p>""",
      "Add the party details out loud (what to bring, what time). Note: the Blue Line is closed that day too (next slide).",
      cls="dark", trans="fade")

slide("blue-line", head("TRANSPORTATION", '<span class="line-pill">Blue Line</span> is closed') + """
<p class="big">Saturday, Dec. 12 ➜ Sunday, Dec. 20</p>
<div class="grid2">
<div class="card"><p class="term">🚌 Free shuttle bus</p><p class="def">Orient Heights ➜ Wood Island ➜ Airport ➜ Maverick ➜ Haymarket</p></div>
<div class="card"><p class="term">⏰ Leave early</p><p class="def">The bus is slow. Leave <b>40 minutes</b> early.</p></div>
</div>
<p class="fragment">That means <b>Tuesday (party!)</b> and <b>Thursday, Dec. 17</b>. Plan ahead!</p>""",
      "MBTA: Blue Line suspended Bowdoin to Orient Heights, Dec. 12 to 20 (track work). Free, accessible shuttle buses "
      "serve every station from Orient Heights to Maverick, then go to Haymarket (Orange + Green Line). "
      "No shuttle to Bowdoin, Government Center, State or Aquarium. MBTA says plan 40 to 55 extra minutes. "
      "Check mbta.com/alerts or call 617-222-3200.", cls="alt")

done = 10
dots = "".join(f'<div class="dot{" done" if i < done else ""}"></div>' for i in range(20))
slide("quiz-catch-up", head("QUIZZES", "Catch up on your quizzes!") + f"""
<div class="dots">{dots}</div>
<p class="big"><b style="color:#047857">10 students</b> finished the Week 12 Quiz.<br><b style="color:var(--red)">10 students</b> did not finish yet.</p>
<p class="fragment">Open <b>My ESOL App</b>. Finish the Week 12 Quiz this week.</p>""",
      "No names on screen. 10 of 20 have not finished the Week 12 Quiz. If students missed older quizzes, they can catch up on those too.")

# ------------------------------------------------------------------ big number + year review
slide("review-rules", head("REVIEW · BEFORE WE FINISH", "Two rules to remember") + """
<div class="grid2">
<div class="card"><p class="def">Big numbers</p>
<p class="term" style="font-size:56px">3<span style="color:#d49a1a">,</span>450<span style="color:#0f7a7a">,</span>000</p>
<p class="ans slot fragment">three <span style="color:#7a5600">million</span> four hundred fifty <span style="color:#0b5f5f">thousand</span></p>
<p class="def fragment">Read the group, say the comma's name. No "and". No "s".</p></div>
<div class="card"><p class="def">Years</p>
<p class="term" style="font-size:56px">1985 · 2008 · 2026</p>
<p class="ans slot fragment">nineteen eighty-five · two thousand eight · twenty twenty-six</p>
<p class="def fragment">Split the year in two. 2000 to 2009: "two thousand". No commas.</p></div>
</div>""",
      "Quick recap before the test. Ask: What's the name of the first comma? (thousand) The second? (million) The third? (billion)")

BIG = [16500, 250000, 1300000, 7050000, 2400000000, 900000]
slide("review-big", head("REVIEW · SAY IT", "Read these numbers out loud")
      + '<div class="grid2">' + "".join(f'<div class="card"><p class="term">{n:,}</p><p class="ans slot fragment">{words(n)}</p></div>' for n in BIG) + "</div>",
      "Point at a student, they read it, then click to check. 7,050,000 is the trap: seven million fifty thousand. "
      "2,400,000,000 = two billion four hundred million.", cls="alt")

YEARS = [1776, 1950, 1915, 2001, 2019, 2030]
slide("review-years", head("REVIEW · SAY IT", "Read these years out loud")
      + '<div class="grid3">' + "".join(f'<div class="card"><p class="term">{y}</p><p class="ans slot fragment">{year_words(y)}</p></div>' for y in YEARS) + "</div>",
      "1950 / 1915 is the 50-or-15 listening trap: nineteen FIFty vs nineteen fifTEEN. Ask: what happened in 1776? (U.S. independence)")

TEST = [(15000, "fifteen thousand"), (50000, "fifty thousand"), (608000, None), (3200000, None),
        ("1913", "nineteen thirteen"), ("1930", "nineteen thirty"), ("2007", "two thousand seven"), (1000000000, None)]
cards = "".join(f'<div class="card" style="align-items:center"><p class="def">{i}.</p><p class="term slot fragment">{n if isinstance(n, str) else f"{n:,}"}</p></div>'
                for i, (n, _) in enumerate(TEST, 1))
say = "; ".join(f"{i}. {w or words(n)}" for i, (n, w) in enumerate(TEST, 1))
slide("review-test", head("TEST · LISTEN AND WRITE", "Write the number you hear") + f'<div class="grid4">{cards}</div>'
      + '<p class="small">Numbers 5 to 7 are years. No commas in years!</p>',
      f"Students write on scrap paper or the back of the worksheet. Read each one twice, then they check with a partner, then click. Say: {say}. "
      "Pairs 1/2 (15,000 vs 50,000) and 5/6 (1913 vs 1930) test the -teen vs -ty stress.", cls="alt")

# ------------------------------------------------------------------ numbers deck, Part 11 to the end
for sid in KEEP:
    SLIDES.append((sid, (tmp / f"project/slides/{sid}.html").read_text()))

# ------------------------------------------------------------------ Price Game + quiz
slide("price-game", """<p class="eyebrow rise" style="--i:0">NOW PLAY</p>
<h1 class="rise" style="--i:1">The Price Game</h1>
<p class="sub rise" style="--i:2">How much does it cost? Guess the price!</p>
<div class="cue rise" style="--i:3;margin-top:24px"><a href="https://esol-level-3.vercel.app/activities/games/price-game/" style="color:inherit">Open the Price Game ➜</a></div>""",
      "Click the orange button to open the game. Handout: price-game-mini-lessons.pdf (prices, cheaper / more expensive, for / since, round trackers).",
      cls="dark", trans="fade")

slide("wrap-up", """<p class="eyebrow rise" style="--i:0">BEFORE YOU GO</p>
<h2 class="rise" style="--i:1">Week 13 Quiz opens tonight at 6 p.m.</h2>
<p class="sub rise" style="--i:2">Find it in My ESOL App. Due <b>Tuesday, Dec. 15</b>.</p>
<p class="sub rise" style="--i:3">Not done with the Week 12 Quiz? Do that one too!</p>""",
      "Week 13 Quiz opens at 6 p.m. tonight, due Tuesday 12/15 (party day).", cls="dark")

order = [sid for sid, _ in SLIDES]
for sid, html in SLIDES:
    (ROOT / f"project/slides/{sid}.html").write_text(html)
(ROOT / "project/deck.css").write_text(CSS)
deck = {
    "v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-10T15:00:00Z"}, "lists": "css",
    "format": {"v": 1, "shared": ["project/deck.css"]},
    "title": "Thursday 12/10: Numbers, Part 2", "cover": "cover", "order": order,
    "sections": {
        "s1": {"description": "Warm-up answers.", "start": "cover"},
        "s2": {"description": "Week 12 Top Learners and Practice Stars.", "start": "top-learners"},
        "s3": {"description": "Reminders: party, Blue Line, quizzes.", "start": "party"},
        "s4": {"description": "Review and test: big numbers and years.", "start": "review-rules"},
        "s5": {"description": "Numbers worksheet, Part 11 to the end.", "start": "ordinals"},
        "s6": {"description": "Price Game and the Week 13 Quiz.", "start": "price-game"},
    },
    "faces": {"lexend": {"family": "Lexend", "href": "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"}},
    "designSystems": [],
}
(ROOT / "project/deck.json").write_text(json.dumps(deck, ensure_ascii=False))
print(len(order), "slides:", " ".join(order))
