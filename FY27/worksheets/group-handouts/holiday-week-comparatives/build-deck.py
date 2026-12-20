#!/usr/bin/env python3
"""Holiday-week class deck (the two classes after the party): comparatives + superlatives.

Day 1: rule review, This or That (8 pairs + a superlative round), Best Buy (compare coats and phone plans).
Day 2: warm-up, Sell It! pitches + awards, plan B Holiday Shopping Challenge, Riddle Bingo (extra time), goodbye.
       Numbers review after the warm-up: read a price in order, always say "hundred", "dollars and" at the point.

Usage: build-deck.py OUT_DIR
Writes OUT_DIR/project/{deck.json,deck.css,slides/*.html} for the claude.ai Slides artifact.
Handouts: build-handouts.py (best-buy-sheet, sell-it-cards, shopping-challenge, riddle-bingo, riddle-bingo-teacher-checklist).
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(sys.argv[1])
_spec = importlib.util.spec_from_file_location(
    "bn", Path(__file__).resolve().parent.parent / "week12-numbers/build-numbers.py")
bn = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bn)


def price_words(price):
    """'3,425.99' -> 'three thousand four hundred twenty-five dollars and ninety-nine cents' (no 'and' inside)."""
    d, _, c = price.replace("$", "").replace(",", "").partition(".")
    out = bn.words(int(d)) + " dollars"
    if c and int(c):
        out += " and " + bn.words(int(c)) + " cents"
    return out

(ROOT / "project/slides").mkdir(parents=True, exist_ok=True)

CSS = """:root {
  --ink: #1f2340;
  --ink-soft: #454a6b;
  --paper: #faf6ee;
  --paper2: #efe6d4;
  --blue: #2b74c4;
  --orange: #f2a33a;
  --line: #d8cdb6;
}
body { font-family: 'Lexend', Arial, sans-serif; color: var(--ink); }
section { padding: 128px; background: var(--paper); color: var(--ink); display: flex; flex-direction: column; gap: 40px; }
section.alt { background: var(--paper2); }
section.dark { background: var(--ink); color: var(--paper); justify-content: center; }
h1 { font-size: 160px; font-weight: 700; line-height: 1.0; }
h2 { font-size: 80px; font-weight: 700; line-height: 1.1; }
h3 { font-size: 48px; font-weight: 600; line-height: 1.2; }
p { font-size: 40px; line-height: 1.35; }
.eyebrow { font-size: 32px; font-weight: 600; color: var(--blue); letter-spacing: 2px; }
.dark .eyebrow { color: var(--orange); }
.dark .sub { color: #d9d4c7; font-size: 48px; }
.k { color: var(--blue); font-weight: 700; }
.dark .k { color: var(--orange); }

.forms { display: flex; flex-direction: column; }
.forms .fr { display: grid; grid-template-columns: 1fr 1.25fr 1.5fr; gap: 32px; border-bottom: 3px solid var(--line); padding: 10px 0; align-items: center; }
.forms .fr p { font-size: 44px; font-weight: 600; }
.forms .fr.h p { font-size: 32px; color: var(--ink-soft); font-weight: 600; }
.forms .fr .one { font-weight: 700; }

.vs { display: grid; grid-template-columns: 1fr 140px 1fr; align-items: center; flex: 1; }
.pick { background: var(--paper2); border-radius: 32px; padding: 48px 32px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.alt .pick { background: var(--paper); }
.pick .em { font-size: 150px; line-height: 1.1; }
.pick .nm { font-size: 64px; font-weight: 700; text-align: center; line-height: 1.15; }
.pick .ab { font-size: 36px; font-weight: 700; color: var(--paper); background: var(--blue); border-radius: 999px; padding: 2px 28px; }
.vs .or { font-size: 56px; font-weight: 700; color: var(--ink-soft); text-align: center; }
.say { background: var(--orange); color: var(--ink); border-radius: 20px; padding: 16px 32px; font-size: 44px; font-weight: 600; align-self: flex-start; }

.pills { display: flex; flex-wrap: wrap; gap: 16px; }
.pill { font-size: 36px; font-weight: 600; border-radius: 999px; padding: 6px 28px; white-space: nowrap; background: var(--paper2); }
.alt .pill { background: var(--paper); }

.steps { display: flex; flex-direction: column; gap: 32px; }
.steps.tight { gap: 20px; }
.steps.tight .step p { font-size: 44px; }
.steps.tight .step .num { width: 64px; height: 64px; font-size: 34px; }
.step { display: flex; align-items: center; gap: 32px; }
.step .num { flex: none; background: var(--ink); color: var(--paper); font-size: 40px; font-weight: 700; border-radius: 999px; width: 76px; height: 76px; display: flex; align-items: center; justify-content: center; }
.step p { font-size: 48px; }

.lines { display: flex; flex-direction: column; gap: 28px; }
.lines p { font-size: 52px; font-weight: 600; }
.lines .ex { font-size: 36px; font-weight: 400; color: var(--ink-soft); font-style: italic; }

.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 28px 40px; }
.grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 40px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
.card { background: var(--paper2); border-radius: 24px; padding: 28px 36px; display: flex; flex-direction: column; gap: 8px; }
.alt .card { background: var(--paper); }
.card .term { font-size: 48px; font-weight: 700; }
.card .def { font-size: 40px; color: var(--ink-soft); }
.card .em { font-size: 96px; line-height: 1.1; }
.card.center { align-items: center; text-align: center; }
.price { font-size: 120px; font-weight: 700; color: var(--blue); }

.wu { display: flex; flex-direction: column; }
.wu .row { display: flex; align-items: center; gap: 28px; border-bottom: 3px solid var(--line); padding: 12px 0; }
.wu .n { flex: none; font-size: 36px; font-weight: 700; width: 44px; color: var(--blue); }
.wu .q { font-size: 44px; font-weight: 600; flex: 1; }
.wu .hint { font-size: 36px; color: var(--ink-soft); font-weight: 400; }
.wu .a { font-size: 44px; font-weight: 700; color: var(--blue); }

.pitch { background: var(--paper2); border-radius: 32px; padding: 40px 56px; display: flex; flex-direction: column; gap: 18px; }
.pitch p { font-size: 48px; }
.cue { background: var(--orange); color: var(--ink); border-radius: 20px; padding: 16px 32px; font-size: 44px; font-weight: 700; align-self: flex-start; }

.chunks { display: flex; gap: 20px; align-items: stretch; }
.chunk { background: var(--paper2); border-radius: 24px; padding: 36px 28px; display: flex; flex-direction: column; align-items: center; gap: 16px; flex: 1; }
.alt .chunk { background: var(--paper); }
.chunk .dg { font-size: 128px; font-weight: 700; line-height: 1.1; }
.chunk .wd { font-size: 48px; font-weight: 600; text-align: center; }
.chunk .lab { font-size: 28px; color: var(--ink-soft); font-weight: 600; }
.bigprice { font-size: 160px; font-weight: 700; line-height: 1.0; }
.ab2 { display: flex; flex-direction: column; gap: 36px; }
.abq { display: flex; align-items: center; gap: 28px; }
.abq .pr { flex: none; width: 380px; font-size: 64px; font-weight: 700; }
.abq .ch { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.abq .ok.fragment { flex: none; font-size: 52px; }
.ab2.tight { gap: 24px; }
.ab2.tight .ch p { font-size: 38px; }
.abq .ch p { font-size: 44px; }
.xx { color: var(--ink-soft); text-decoration: line-through; text-decoration-thickness: 3px; }
.ok { color: var(--blue); font-weight: 700; }
.wu.long .q { flex: none; width: 330px; font-size: 52px; font-weight: 700; }
.wu.long .a { font-size: 38px; flex: 1; }
.dict { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
.dict .card .term { font-size: 40px; }
.dict .card p.pp { font-size: 52px; font-weight: 700; }
.prods { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 32px; }
.prod { background: var(--paper2); border-radius: 24px; padding: 36px 36px; display: flex; flex-direction: column; gap: 14px; }
.alt .prod { background: var(--paper); }
.prod .pn { font-size: 52px; font-weight: 700; }
.prod .pp { font-size: 96px; font-weight: 700; color: var(--blue); line-height: 1.1; }
.prod .ft { font-size: 40px; }
.prod .ft b { font-weight: 700; }
.qs { display: flex; gap: 20px; flex-wrap: wrap; }
.qs p { font-size: 40px; font-weight: 600; background: var(--orange); color: var(--ink); border-radius: 999px; padding: 6px 28px; }
.fragment { opacity: 0; }
.fragment.visible { opacity: 1; transition: opacity 300ms ease; }
.fragment.slot { opacity: 1; color: transparent; background-color: #ddd0b5; border-radius: 12px; }
.fragment.slot.visible { color: var(--blue); background-color: transparent; transition: color 300ms ease, background-color 300ms ease; }
.fragment.slot.current-fragment { background-color: #f7dcae; }
.rise { animation: rise 500ms ease-out both; animation-delay: calc(var(--i, 0) * 120ms); }
@keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
"""

SLIDES = []

# Best Buy (Day 1): no-prep compare-and-choose. Made-up products, no real brands.
COATS = {  # name: (price, warmth 1-5, weight lb, customer stars)
    "A": ("City Coat", 159, 3, 2, 3.9),
    "B": ("Arctic Coat", 249, 5, 5, 4.8),
    "C": ("Puffy Coat", 89, 4, 3, 4.2),
}
PLANS = {  # name: (price per month, data, international calls, stars)
    "A": ("Plan A", 25, "5 GB", "No", 3.8),
    "B": ("Plan B", 60, "Unlimited", "80 countries", 4.6),
    "C": ("Plan C", 40, "15 GB", "20 countries", 4.1),
}


def slide(sid, body, notes, cls="", trans=""):
    c = f' class="{cls}"' if cls else ""
    t = f' data-transition="{trans}"' if trans else ""
    SLIDES.append((sid, f'<section id="{sid}"{c}{t}>\n{body}\n<aside>{notes}</aside>\n</section>\n'))


def head(eyebrow, title):
    return f'<p class="eyebrow">{eyebrow}</p>\n<h2>{title}</h2>'


def pills(words):
    return '<div class="pills">' + "".join(f'<p class="pill">{w}</p>' for w in words) + "</div>"


def steps(items):
    return '<div class="steps">' + "".join(
        f'<div class="step"><p class="num">{i}</p><p>{s}</p></div>' for i, s in enumerate(items, 1)) + "</div>"


# ================================================================== DAY 1
slide("cover", """<p class="eyebrow rise" style="--i:0">HOLIDAY WEEK · THURSDAY, DEC. 17</p>
<h1 class="rise" style="--i:1">Better, Cheaper, the Best</h1>
<p class="sub rise" style="--i:2">Compare the things we buy.</p>
<p class="sub rise" style="--i:3">Today: This or That? Then Best Buy!</p>""",
      "Easy, fun class. Low attendance is fine: everything works with 3 students or 15. "
      "Handout today: best-buy-sheet.pdf (one per student). No prep needed.",
      cls="dark", trans="fade")

slide("plan", head("THURSDAY, DEC. 17", "Tonight’s plan") + """
<p class="say">Only 2 more classes before winter break: tonight and Tuesday!</p>
<div class="steps tight">
<div class="step"><p class="num">1</p><p>Warm-up: <i>for</i> / <i>since</i> + <b>eat</b> and <b>drink</b></p></div>
<div class="step"><p class="num">2</p><p>Week 13 stars ⭐</p></div>
<div class="step"><p class="num">3</p><p>Review: cheap ➜ <span class="k">cheaper</span> ➜ <span class="k">the cheapest</span></p></div>
<div class="step"><p class="num">4</p><p>This or That?</p></div>
<div class="step"><p class="num">5</p><p>Best Buy: winter coats and phone plans</p></div>
</div>""",
      "Two classes left before break: tonight (Thu 12/17) and Tuesday 12/22. Back on Tuesday, January 5. "
      "Week 14 Quiz opens tonight at 6 p.m., due Tuesday 12/22.")

slide("top-learners", '<img src="/_blob/85e94ab13e38eebc5416f4f1e31d9a7a" alt="Week 13 Top Learners: Bryan 449, Fredy T 425, Diego 367, Nuvia 321, Carolina 231, Mirna 217 points" style="width:1920px;height:1080px;object-fit:contain">',
      "Week 13 Top Learners (Dec 7 to 13): Bryan 449, Fredy T 425, Diego 367, Nuvia 321, Carolina 231, Mirna 217. All six did the quiz. Clap for them!",
      cls="dark", trans="fade")
SLIDES[-1] = (SLIDES[-1][0], SLIDES[-1][1].replace('class="dark"', 'class="dark" style="padding:0;gap:0"'))
slide("practice-stars", '<img src="/_blob/cc12ca14cf35841f24a4073615540c7a" alt="Week 13 Practice Stars: Nuvia 4 days, Bryan 1 day, Angie 1 day" style="width:1920px;height:1080px;object-fit:contain">',
      "Week 13 Practice Stars: Nuvia 4 of 5 days, Bryan 1 day, Angie 1 day. Only three people logged home practice. "
      "Nudge: over break, tap Log on the My practice week card any day you practice at home.",
      cls="dark", trans="fade")
SLIDES[-1] = (SLIDES[-1][0], SLIDES[-1][1].replace('class="dark"', 'class="dark" style="padding:0;gap:0"'))

FORMS = [("cheap", "cheaper", "the cheapest"), ("big", "bigger", "the biggest"), ("easy", "easier", "the easiest"),
         ("expensive", "more expensive", "the most expensive"), ("good", "better", "the best"), ("bad", "worse", "the worst")]
rows = "".join(f'<div class="fr"><p class="one">{a}</p><p class="slot fragment">{b}</p>'
               f'<p class="slot fragment">{c}</p></div>' for a, b, c in FORMS)
slide("rules", head("REVIEW", "Compare 2 things. Compare 3 or more.") + f"""
<div class="forms">
<div class="fr h"><p>1 thing</p><p>2 things</p><p>3 or more</p></div>
{rows}
</div>""",
      "One click per word: the 2-things form, then the 3-or-more form, row by row. Before each click, ask the class to say it out loud. "
      "Point out the patterns: short word + -er / the -est; double the last letter (big, bigger); y to i (easy, easier); "
      "long word: more / the most; good and bad are different, so just remember them.")

slide("tot-how", head("THIS OR THAT?", "Pick one. Say why.") + steps([
    "Look at <b>A</b> and <b>B</b>.",
    "Pick one. Hold up <b>1 finger</b> for A or <b>2 fingers</b> for B.",
    "Say why: <span class=\"k\">I like A because it’s ___er than B.</span>",
]) + pills(["cheaper", "faster", "bigger", "easier", "healthier", "better", "more comfortable", "more delicious"]),
      "Fast and loud. No wrong answers. If someone picks B, ask a B person and an A person to each say one sentence. "
      "Push for the comparative: if they say 'because it's good', ask 'better than what?'")

PAIRS = [
    ("🍩", "Dunkin’", "☕", "Starbucks", "Which coffee is better? Which one is cheaper?"),
    ("📱", "iPhone", "📱", "Samsung", "Which phone is better? Which is more expensive? Easier to use?"),
    ("🛒", "Market Basket", "🛒", "Stop &amp; Shop", "Which supermarket is cheaper? Which one is bigger? Closer to your house?"),
    ("🍔", "McDonald’s", "👑", "Burger King", "Which burger is better? Which fries are saltier?"),
    ("👟", "Nike", "👟", "Adidas", "Which shoes are more comfortable? More expensive?"),
    ("🥤", "Coke", "🥤", "Pepsi", "Which is sweeter? Which one is better? Some people say they taste the same!"),
    ("📦", "Shop online", "🏬", "Shop in a store", "Which is easier? Faster? Which is cheaper? Which is more fun?"),
    ("🚇", "The T", "🚗", "A car", "Which is cheaper? Faster? Which is better in the snow?"),
]
for i, (e1, a, e2, b, note) in enumerate(PAIRS, 1):
    slide(f"tot-{i}", f"""<p class="eyebrow">THIS OR THAT? · {i} OF {len(PAIRS)}</p>
<div class="vs">
<div class="pick fragment" data-fragment-index="0"><p class="ab">A</p><p class="em">{e1}</p><p class="nm">{a}</p></div>
<p class="or fragment" data-fragment-index="1">or</p>
<div class="pick fragment" data-fragment-index="1"><p class="ab">B</p><p class="em">{e2}</p><p class="nm">{b}</p></div>
</div>
<p class="say fragment" data-fragment-index="2">I like ___ because it’s ___er than ___.</p>""",
          f"Click 1: A. Click 2: B. Click 3: the sentence frame. Hands up: 1 finger for A, 2 for B. Then ask: {note}", cls="alt" if i % 2 == 0 else "")

best_q = [("the best pizza", "in Boston?"), ("the cheapest supermarket", "near you?"),
          ("the best place for coffee", "in your neighborhood?"), ("the most expensive thing", "in your home?")]
slide("tot-best", head("NOW 3 OR MORE", "What’s the best?") + '<div class="lines">' + "".join(
    f'<p class="fragment">What’s <span class="k">{a}</span> {b}</p>' for a, b in best_q) + """
<p class="ex fragment">I think ___ is the best / the cheapest / the most expensive ___.</p>
</div>""",
      "One question per click. Let 2 or 3 people answer each one with a full sentence. "
      "The last one is a funny one: the TV, the couch, the car... or 'my kids!'")

# ------------------------------------------------------------------ best buy
slide("buy", """<p class="eyebrow rise" style="--i:0">NOW SHOP</p>
<h1 class="rise" style="--i:1">Best Buy</h1>
<p class="sub rise" style="--i:2">Compare. Choose. Say why.</p>""",
      "Pass out best-buy-sheet.pdf. Partners or small groups. Two rounds: winter coats, then phone plans. "
      "The facts are on the sheet and on the slides.",
      cls="dark", trans="fade")

slide("buy-how", head("HOW TO PLAY", "Which one is the best buy?") + steps([
    "Read the facts about <b>A</b>, <b>B</b>, and <b>C</b>.",
    "Answer: which one is <span class=\"k\">the cheapest</span>? <span class=\"k\">the warmest</span>?",
    "Choose one to buy. There is no wrong answer!",
    "Tell the class why: <span class=\"k\">I want C because it’s cheaper than B.</span>",
]),
      "About 8 minutes per round: 4 to read and answer, 4 to share. Everyone has to say why with a comparative.")

BW = [("warm", "warmer", "the warmest"), ("heavy", "heavier", "the heaviest"),
      ("light", "lighter", "the lightest"), ("cheap", "cheaper", "the cheapest")]
slide("buy-words", head("SHOPPING WORDS", "Compare the facts.") + '<div class="grid2">' + "".join(
    f'<div class="card"><p class="term">{a}</p><p class="def">{b} · <b>{c}</b></p></div>' for a, b, c in BW) + """</div>
<p>Data: <span class="k">more data</span> · <span class="k">the most data</span></p>
<p>Stars: <span class="k">better</span> · <span class="k">the best</span></p>""",
      "Heavy and light are opposites: act them out. y to i again: heavy, heavier, the heaviest.",
      cls="alt")


def stars(n):
    return f"{n} ★"


coat_cards = "".join(
    f'<div class="prod"><p class="pn">🧥 {k}. {n}</p><p class="pp">${pr}</p>'
    f'<p class="ft">Warm: <b>{w} out of 5</b></p><p class="ft">Weight: <b>{lb} lb</b></p><p class="ft">Customers: <b>{stars(st)}</b></p></div>'
    for k, (n, pr, w, lb, st) in COATS.items())
slide("buy-1", head("ROUND 1 · WINTER COATS", "Which coat is the best buy?") + f'<div class="prods">{coat_cards}</div>'
      + '<div class="qs"><p class="fragment">The cheapest?</p><p class="fragment">The warmest?</p>'
        '<p class="fragment">The lightest?</p><p class="fragment">The best stars?</p></div>',
      "One question per click; the class answers with a full sentence: 'Coat C is the cheapest.' "
      "Answers: cheapest C ($89), warmest B (5), lightest A (2 lb), best stars B (4.8). "
      "Then: Which one do you want? Good debate: B is the warmest, but it's the most expensive and the heaviest.")

plan_cards = "".join(
    f'<div class="prod"><p class="pn">📱 {n}</p><p class="pp">${pr}<span style="font-size:36px">/month</span></p>'
    f'<p class="ft">Data: <b>{gb}</b></p><p class="ft">International calls: <b>{intl}</b></p><p class="ft">Customers: <b>{stars(st)}</b></p></div>'
    for k, (n, pr, gb, intl, st) in PLANS.items())
slide("buy-2", head("ROUND 2 · PHONE PLANS", "Which plan is the best for you?") + f'<div class="prods">{plan_cards}</div>'
      + '<div class="qs"><p class="fragment">The cheapest?</p><p class="fragment">The most data?</p>'
        '<p class="fragment">The best for calling family?</p></div>',
      "Answers: cheapest A ($25), most data B (unlimited), best for calling family B (international calls to 80 countries; A has none). "
      "This one gets personal: people pick different plans for different reasons. Ask 3 or 4 people which plan they want and why.",
      cls="alt")

slide("buy-choose", head("YOUR CHOICE", "What do you buy? Why?") + """<div class="lines">
<p>I want coat ___ because it’s <span class="k">___er than</span> coat ___.</p>
<p>Plan ___ is <span class="k">more expensive than</span> plan ___, but ________.</p>
<p>Plan ___ is <span class="k">the best</span> for me because ________.</p>
</div>""",
      "Partners say all three, then write two on the sheet. The 'but' sentence is the challenge: "
      "'Plan B is more expensive than plan A, but it has more data.'")

slide("day1-end", """<p class="eyebrow rise" style="--i:0">GREAT JOB!</p>
<h2 class="rise" style="--i:1">Next class: Sell It!</h2>
<p class="sub rise" style="--i:2">You will sell a crazy product to the class.</p>
<p class="sub rise" style="--i:3">Who is the best salesperson?</p>""",
      "End of Day 1.", cls="dark")

# ================================================================== DAY 2
slide("d2-cover", """<p class="eyebrow rise" style="--i:0">HOLIDAY WEEK · TUESDAY, DEC. 22</p>
<h1 class="rise" style="--i:1">Sell It!</h1>
<p class="sub rise" style="--i:2">Make a commercial. Sell a product to the class.</p>
<p class="sub rise" style="--i:3">Who is the best salesperson?</p>""",
      "Handouts: sell-it-cards.pdf (cut the 12 cards apart; cut the planners in half, one per pair). "
      "Today: warm-up, a numbers review (prices), then Sell It! Very small class? Skip to the Shopping Challenge slide (shopping-challenge.pdf).",
      cls="dark", trans="fade")

WU = [("A Honda is", "than a BMW.", "cheap", "cheaper"),
      ("Boston is", "than Miami in winter.", "cold", "colder"),
      ("A new car is", "than a used car.", "expensive", "more expensive"),
      ("My English is", "now than in September!", "good", "better"),
      ("December is the", "month of the year.", "busy", "busiest")]
slide("warmup", head("WARM-UP", "Write the right word.") + '<div class="wu">' + "".join(
    f'<div class="row"><p class="n">{i}</p><p class="q">{a} ______ {b} <span class="hint">({w})</span></p>'
    f'<p class="a slot fragment">{ans}</p></div>' for i, (a, b, w, ans) in enumerate(WU, 1)) + "</div>",
      "Students say the answer, then click. Number 5 is a superlative: busy, busier, the busiest (y to i).")

# ------------------------------------------------------------------ numbers review
slide("nr-order", head("NUMBERS REVIEW", "Read a price in order: left ➜ right") + """
<p class="bigprice">$3,425.99</p>
<div class="chunks">
<div class="chunk"><p class="dg">3,</p><p class="wd slot fragment">three thousand</p></div>
<div class="chunk"><p class="dg">425</p><p class="wd slot fragment">four <b>hundred</b> twenty-five</p></div>
<div class="chunk"><p class="dg">.</p><p class="wd slot fragment">dollars and</p></div>
<div class="chunk"><p class="dg">99</p><p class="wd slot fragment">ninety-nine cents</p></div>
</div>""",
      "One click per piece. Before each click, the class says that piece. Point at the comma: say 'thousand' there. "
      "Then read the whole thing together, twice. The point (.) is where you say 'dollars and'.")

slide("nr-hundred", head("DON’T FORGET · 3 NUMBERS BEFORE THE POINT", "Always say “hundred.”") + """
<div class="ab2">
<div class="abq"><p class="pr">$425</p><div class="ch"><p class="xx">four twenty-five</p><p class="ok fragment">four <u>hundred</u> twenty-five dollars</p></div></div>
<div class="abq"><p class="pr">$1,350</p><div class="ch"><p class="xx">one thousand three fifty</p><p class="ok fragment">one thousand three <u>hundred</u> fifty dollars</p></div></div>
<div class="abq"><p class="pr">$15,300</p><div class="ch"><p class="xx">fifteen thousand three</p><p class="ok fragment">fifteen thousand three <u>hundred</u> dollars</p></div></div>
</div>
<p class="fragment">No “hundred” = a different number! <span class="k">three</span> = $3, <span class="k">three hundred</span> = $300</p>""",
      "Cashiers sometimes say 'four twenty-five' for $4.25, which is why this is confusing. "
      "Today we say the full price: every 3-digit group gets 'hundred'. Ask: what number did 'fifteen thousand three' make? ($15,003.)",
      cls="alt")

AB = [("$350.25", "three hundred fifty dollars and twenty-five cents", "three fifty and twenty-five", 1),
      ("$2,400", "two thousand four hundred dollars", "two thousand and four dollars", 0),
      ("$1,075.50", "one thousand seventy-five dollars and fifty cents", "one thousand seven hundred five and fifty", 1),
      ("$12,600", "twelve thousand six hundred dollars", "twelve thousand six dollars", 0)]
ab_rows = ""
for pr, right, wrong, right_second in AB:
    a, b = (wrong, right) if right_second else (right, wrong)
    ab_rows += (f'<div class="abq"><p class="pr">{pr}</p><div class="ch">'
                f'<p><b>A</b> &nbsp;{a}</p><p><b>B</b> &nbsp;{b}</p></div>'
                f'<p class="ok fragment">✓ {"B" if right_second else "A"}</p></div>')
slide("nr-ab", head("NUMBERS REVIEW", "A or B? Which one is right?") + f'<div class="ab2 tight">{ab_rows}</div>',
      "Fingers up: 1 for A, 2 for B. Then click for the answer. If many people miss one, go back to the last two slides.")

PRACTICE = ["$245", "$1,310.75", "$3,099.50", "$8,405.20", "$650.15", "$12,999.99"]
slide("nr-practice", head("YOUR TURN", "Say it. Then click.") + '<div class="wu long">' + "".join(
    f'<div class="row"><p class="n">{i}</p><p class="q">{pr}</p><p class="a slot fragment">{price_words(pr)}</p></div>'
    for i, pr in enumerate(PRACTICE, 1)) + "</div>",
      "Choral first, then call on individuals. Listen for 'hundred' and 'dollars and'. #3 has no hundreds digit: 'three thousand ninety-nine'. "
      "#4 has a zero in the middle: 'eight thousand four hundred five'.",
      cls="alt")

DA = ["$189.99", "$2,450", "$615.30", "$7,020.50"]
DB = ["$349.95", "$1,180", "$905.60", "$4,300.25"]
slide("nr-dictation", head("PARTNERS", "Price dictation") + """<div class="dict">
<div class="card"><p class="term">Partner A reads:</p>""" + "".join(f'<p class="pp">{x}</p>' for x in DA) + """</div>
<div class="card"><p class="term">Partner B reads:</p>""" + "".join(f'<p class="pp">{x}</p>' for x in DB) + """</div>
</div>
<p class="say">Read it. Your partner writes it. Then check!</p>""",
      "Partner B covers the slide or turns around while A reads, then switch. "
      "Answers to check: " + "; ".join(f"{x} = {price_words(x)}" for x in DA + DB) + ". "
      "Then into Sell It! Every pitch ends with a price: listen for 'hundred' and 'dollars and'.")

slide("sell-how", head("HOW TO PLAY", "Sell it!") + steps([
    "Work with a partner. Take a <b>product card</b>.",
    "Plan your commercial: <b>4 or 5 sentences</b>. (10 minutes)",
    "Sell it to the class! <b>30 seconds</b>.",
    "Everyone votes for the winners.",
]),
      "Pairs pick a card (or you hand them out). Odd number? One group of 3, or you partner with someone. "
      "Walk around and help with the planner while they work. Both partners talk during the commercial.")

slide("sell-model", head("EXAMPLE", "The Snow Shovel 3000") + """<div class="pitch">
<p class="fragment">This is the <b>Snow Shovel 3000</b>. ❄️</p>
<p class="fragment">It is <span class="k">faster than</span> a normal shovel.</p>
<p class="fragment">It is <span class="k">lighter than</span> a big shovel.</p>
<p class="fragment">It is <span class="k">the best</span> shovel in Boston!</p>
<p class="fragment">Only <b>$129.99</b>! Buy it today!</p>
</div>""",
      "Do this one yourself like a real TV commercial: big voice, big smile, hold up an imaginary shovel. "
      "The sillier, the better. Say the price slowly: one hundred twenty-nine dollars and ninety-nine cents. Then ask: Did I use 'than'? Where? What's the superlative?",
      cls="alt")

slide("sell-frames", head("YOUR COMMERCIAL", "Use these sentences.") + """<div class="lines">
<p>This is the ________.</p>
<p>It is ___er than ________.</p>
<p>It is more ________ than ________.</p>
<p>It is the ___est ________ in the world!</p>
<p>Only $____! Buy it today!</p>
</div>""" + pills(["cheaper", "warmer", "easier", "better", "more useful", "more comfortable", "the best", "the most useful"]),
      "Leave this up while pairs plan. Fast pairs: add a 'problem' sentence at the start, like 'Are your hands cold?'")

AW = [("🏆", "Best Salesperson"), ("💡", "Most Useful"), ("😂", "The Funniest"), ("🛒", "I Want to Buy It!")]
slide("awards", head("VOTE!", "And the winner is...") + '<div class="grid4">' + "".join(
    f'<div class="card center"><p class="em">{e}</p><p class="term">{t}</p></div>' for e, t in AW) + """</div>
<p>Which product is <span class="k">the most useful</span>? Which one is <span class="k">the funniest</span>?</p>""",
      "Vote with hands, one award at a time. No voting for your own product! "
      "Ask the winners to say why with a superlative: 'It's the most useful because...'",
      cls="alt")

slide("shopping", head("SMALL CLASS? PLAY THIS", "Holiday Shopping Challenge") + steps([
    "You have <b>$300</b>.",
    "Buy one gift for <b>3 people</b> in your life.",
    "Tell the class: <span class=\"k\">I bought ___ for my ___. It was cheaper than ___.</span>",
]) + '<p class="say">The most expensive gift was the ___. The best gift is the ___.</p>',
      "Plan B for a very small group, or a second activity if Sell It! goes fast. Handout: shopping-challenge.pdf "
      "(side 1 = catalog, side 2 = shopping list + sentences). Talk questions are on the bottom of side 2.")

slide("bingo", head("EXTRA TIME?", "Riddle Bingo!") + steps([
    "Take a board and some beans.",
    "Listen to the riddle. <span class=\"k\">“It’s longer than a jacket and thicker than a sweater...”</span>",
    "Find the picture? Put a bean on it.",
    "A line, 4 corners, or the full board? Shout <b>“Bingo!”</b>",
]) + '<p class="say">The winner reads the next riddles!</p>',
      "Handouts: riddle-bingo.pdf (10 boards, 2 per page; 36 riddle cards, cut apart and shuffle) and "
      "riddle-bingo-teacher-checklist.pdf (for you). Riddle cards have no answer on them, so students can read them. "
      "A student reads a card one sentence at a time; the class guesses; you say the answer and check it off. "
      "Bring dried beans or use paper scraps. After each game, the winner becomes the reader.",
      cls="alt")

slide("goodbye", """<p class="eyebrow rise" style="--i:0">HAPPY HOLIDAYS! 🎉</p>
<h2 class="rise" style="--i:1">See you on Tuesday, January 5!</h2>
<p class="sub rise" style="--i:2">Do your winter break packet.</p>
<p class="sub rise" style="--i:3">Bring it back on January 5 for your goody bag!</p>""",
      "Last class of 2026.", cls="dark")

# ------------------------------------------------------------------ write
order = [sid for sid, _ in SLIDES]
for sid, html in SLIDES:
    (ROOT / f"project/slides/{sid}.html").write_text(html)
(ROOT / "project/deck.css").write_text(CSS)
deck = {
    "v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-17T20:23:38Z"}, "lists": "css",
    "format": {"v": 1, "shared": ["project/deck.css"]},
    "title": "Holiday Week: Better, Cheaper, the Best", "cover": "cover", "order": order,
    "sections": {
        "s1": {"description": "Day 1: plan, Week 13 stars, comparative and superlative review.", "start": "cover"},
        "s2": {"description": "Day 1: This or That? Eight pairs and a superlative round.", "start": "tot-how"},
        "s3": {"description": "Day 1: Best Buy, compare coats and phone plans.", "start": "buy"},
        "s4": {"description": "Day 2: warm-up and numbers review (prices).", "start": "d2-cover"},
        "s5": {"description": "Day 2: Sell It! pitches and awards.", "start": "sell-how"},
        "s6": {"description": "Day 2: Shopping Challenge, Riddle Bingo, goodbye.", "start": "shopping"},
    },
    "faces": {"lexend": {"family": "Lexend", "href": "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"}},
    "designSystems": [],
}
(ROOT / "project/deck.json").write_text(json.dumps(deck, ensure_ascii=False))
print(len(order), "slides:", " ".join(order))
