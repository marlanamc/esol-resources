#!/usr/bin/env python3
"""Writes the English Numbers slide deck files (deck.json, deck.css, slides/*.html)."""
import importlib.util
import json
import sys
from pathlib import Path

BUILD = Path("/Users/marlanacreed/Projects/ESOL_Teacher_Resources/FY27/worksheets/group-handouts/week12-numbers/build-numbers.py")
spec = importlib.util.spec_from_file_location("bn", BUILD)
bn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bn)
words, ordinal, suffix, year_words = bn.words, bn.ordinal, bn.suffix, bn.year_words

ROOT = Path(sys.argv[1])
(ROOT / "project/slides").mkdir(parents=True, exist_ok=True)

FAM = {  # Number Tower's comma colors (src/components/games/NumberTowerGame/theme.ts)
    "ones": ("#64748b", "#475569", ""),
    "thousand": ("#0f7a7a", "#0b5f5f", "thousand"),
    "million": ("#d49a1a", "#7a5600", "million"),
    "billion": ("#c2415f", "#9b2c47", "billion"),
    "trillion": ("#2f67b5", "#1d4f91", "trillion"),
}
FAMS = ["ones", "thousand", "million", "billion", "trillion"]

CSS = """:root {
  --ink: #1f2340;
  --ink-soft: #454a6b;
  --paper: #faf6ee;
  --paper2: #efe6d4;
  --blue: #2b74c4;
  --orange: #f2a33a;
  --purple: #6a2c91;
  --red: #b3372b;
  --flap: #16211c;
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
.small { font-size: 32px; color: var(--ink-soft); }
.big { font-size: 64px; font-weight: 600; line-height: 1.25; }
.yr { display: flex; gap: 20px; align-items: flex-start; }
.yr p { font-size: 40px; font-weight: 600; }
.huge { font-size: 120px; font-weight: 700; line-height: 1.05; }
.k { color: var(--blue); font-weight: 700; }
.x { color: var(--red); text-decoration: line-through; }

.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 48px; }
.grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 28px; }
.grid4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 24px; }
.card { background: var(--paper2); border-radius: 24px; padding: 28px 36px; display: flex; flex-direction: column; gap: 8px; }
.alt .card { background: var(--paper); }
.card .term { font-size: 48px; font-weight: 700; }
.card .def { font-size: 32px; color: var(--ink-soft); }
.card .ans { font-size: 36px; font-weight: 700; color: var(--blue); }

.tiles { display: grid; grid-template-columns: repeat(10, 1fr); gap: 14px; }
.tile { background: var(--paper2); border-radius: 18px; padding: 16px 4px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.alt .tile { background: var(--paper); }
.tile .d { font-size: 56px; font-weight: 700; line-height: 1.1; }
.tile .w { font-size: 26px; color: var(--ink-soft); }
.tile.hot { background: var(--orange); }
.tile.hot .w { color: var(--ink); font-weight: 600; }

.row { display: flex; align-items: center; gap: 32px; border-bottom: 3px solid #d8cdb6; padding: 12px 0; }
.row .n { font-size: 36px; font-weight: 700; width: 48px; color: var(--blue); }
.row .q { font-size: 44px; font-weight: 700; width: 420px; }
.row .a { font-size: 40px; font-weight: 600; color: var(--blue); flex: 1; }
.row.tight { padding: 6px 0; }
.row.tight .q, .row.tight .a { font-size: 36px; }

.pill { font-size: 34px; font-weight: 600; border-radius: 999px; padding: 6px 28px; white-space: nowrap; }
.pill.ink { background: var(--ink); color: var(--paper); }
.pill.or { background: var(--orange); color: var(--ink); }

.pairs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.pair { background: var(--paper2); border-radius: 24px; padding: 24px; display: flex; justify-content: center; align-items: center; gap: 28px; font-size: 60px; font-weight: 700; }
.alt .pair { background: var(--paper); }
.pair .lab { font-size: 32px; color: var(--ink-soft); }
.hit { background: var(--blue); color: var(--paper); border-radius: 999px; padding: 0 24px; }

.strip { display: flex; justify-content: center; align-items: flex-start; gap: 12px; }
.grp { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.digits { background: var(--flap); color: #f7f1dc; font-size: 96px; font-weight: 700; border-radius: 16px; padding: 4px 24px; letter-spacing: 8px; line-height: 1.2; }
.comma { font-size: 96px; font-weight: 700; color: #8a8472; line-height: 1.2; }
.bar { height: 12px; border-radius: 999px; align-self: stretch; background: #c9c2ad; }
.gname { font-size: 36px; font-weight: 700; min-height: 44px; }

.step { display: flex; align-items: center; gap: 28px; }
.step .num { background: var(--ink); color: var(--paper); font-size: 36px; font-weight: 700; border-radius: 999px; width: 64px; height: 64px; display: flex; align-items: center; justify-content: center; }
.step p { font-size: 44px; }

.cue { background: var(--orange); color: var(--ink); border-radius: 20px; padding: 16px 32px; font-size: 44px; font-weight: 700; align-self: flex-start; }
.rule { border-left: 12px solid var(--blue); padding: 8px 0 8px 32px; }
.rule p { font-size: 44px; }
.check { background: #fffdf7; border: 4px solid var(--ink); border-radius: 20px; padding: 36px 48px; display: flex; flex-direction: column; gap: 28px; }
.check .line { display: flex; align-items: flex-end; gap: 24px; font-size: 36px; }
.check .fillin.slot { width: auto; flex: 1; }
.check .fillin { flex: 1; border-bottom: 3px solid var(--ink); font-size: 40px; font-weight: 700; color: var(--blue); padding: 0 12px; min-height: 52px; }
.check .amt { border: 3px solid var(--ink); padding: 4px 20px; font-size: 40px; font-weight: 700; color: var(--blue); }

.bingo { display: grid; grid-template-columns: repeat(6, 1fr); gap: 20px; }
.bingo .card { align-items: center; padding: 22px 8px; }
.bingo .term { font-size: 46px; }

.nt { background: #f7f5ec; color: #16211c; padding: 64px 128px; }
.nt .band { background: #0e3b2e; color: #f7f1dc; border-radius: 28px; padding: 28px 40px; display: flex; flex-direction: column; gap: 4px; }
.nt .band .eye { font-size: 28px; font-weight: 700; color: #e2b33c; letter-spacing: 3px; }
.nt .band .t { font-size: 60px; font-weight: 700; }
.floor { display: flex; align-items: center; gap: 20px; background: #ffffff; border: 3px solid #16211c; border-radius: 18px; padding: 4px 20px; }
.floor .fn { width: 48px; height: 48px; border-radius: 999px; color: #ffffff; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.floor .ft { font-size: 32px; font-weight: 700; flex: 1; }
.floor .fs { font-size: 28px; font-weight: 700; color: #4a4840; }
.roof { background: #16211c; color: #f7f1dc; border-radius: 18px; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; }
.roof .rt { font-size: 32px; font-weight: 700; }
.roof .rs { font-size: 26px; color: #c9d5ce; }
.shops { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 12px; }
.shop { background: #ffffff; border: 2px solid #d8d1bb; border-radius: 16px; padding: 8px 12px; font-size: 24px; text-align: center; font-weight: 700; }
.howto p { font-size: 40px; }

.fragment { opacity: 0; }
.fragment.visible { opacity: 1; transition: opacity 300ms ease; }
/* Answer blanks: a grey bar before the click, the blue answer after. */
.fragment.slot { opacity: 1; color: transparent; background-color: #ddd0b5; border-radius: 12px; width: fit-content; }
.fragment.slot.visible { color: var(--blue); background-color: transparent; transition: color 300ms ease, background-color 300ms ease; }
.fragment.slot.current-fragment { background-color: #f7dcae; }
.row .a.slot { flex: 0 1 auto; }
/* Circle answers: the right choice turns into a blue pill on click. */
.fragment.opt { opacity: 1; border-radius: 999px; padding: 0 24px; }
.fragment.opt.visible { background-color: var(--blue); color: var(--paper); transition: background-color 300ms ease, color 300ms ease; }
.pair .opt { font-size: inherit; font-weight: 700; padding: 0 24px; }
.rise { animation: rise 500ms ease-out both; animation-delay: calc(var(--i, 0) * 120ms); }
@keyframes rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
"""

SLIDES = []  # (id, html)


def slide(sid, body, notes, cls="", trans=""):
    c = f' class="{cls}"' if cls else ""
    t = f' data-transition="{trans}"' if trans else ""
    SLIDES.append((sid, f'<section id="{sid}"{c}{t}>\n{body}\n<aside>{notes}</aside>\n</section>\n'))


def head(eyebrow, title):
    return f'<p class="eyebrow">{eyebrow}</p>\n<h2>{title}</h2>'


def rows(items, frag=True, tight=False):
    f = " slot fragment" if frag else ""
    t = " tight" if tight else ""
    return '<div style="display:flex;flex-direction:column;gap:0">' + "".join(
        f'<div class="row{t}"><p class="n">{i}</p><p class="q">{q}</p><p class="a{f}">{a}</p></div>'
        for i, (q, a) in enumerate(items, 1)) + "</div>"


def strip(n, show_names=True, reveal=None):
    """reveal: {family: fragment index} to show those names on click."""
    s = f"{n:,}".split(",")
    out = []
    for i, g in enumerate(s):
        fam = FAMS[len(s) - 1 - i]
        bar, text, name = FAM[fam]
        zero = int(g) == 0
        barc = bar if (fam != "ones" and not zero) else "#c9c2ad"
        label = name if (show_names and not zero) else "&nbsp;"
        if i:
            out.append('<p class="comma">,</p>')
        fr = f' fragment" data-fragment-index="{reveal[fam]}' if reveal and fam in reveal and not zero else ""
        out.append(f'<div class="grp"><p class="digits">{g}</p><div class="bar" style="background:{barc}"></div>'
                   f'<p class="gname{fr}" style="color:{text}">{label}</p></div>')
    return '<div class="strip">' + "".join(out) + "</div>"


# ------------------------------------------------------------------ 1. warm up + small numbers
slide("cover", """<p class="eyebrow rise" style="--i:0">WEEK 12 · SPENDING + BUDGETING</p>
<h1 class="rise" style="--i:1">English Numbers</h1>
<p class="sub rise" style="--i:2">From 0 to a trillion.</p>
<p class="sub rise" style="--i:3">Say it. Hear it. Write it. Then: Number Tower.</p>""",
      "Fast Car moves to another week. Today is all numbers. Handout: numbers-worksheet.pdf (3 sheets, 6 sides, 20 parts). "
      "The slides follow the parts in order; the eyebrow on each slide names the part. Answer slides reveal one answer per click. "
      "All the rules match Number Tower: American English, no 'and' inside a number, a hyphen for 21 to 99, no 's' on hundred / thousand / million.",
      cls="dark", trans="fade")

slide("warmup", head("WARM UP", "Where do you see numbers?") + """
<div class="grid3">
<div class="card"><p class="term">$4.99</p><p class="def slot fragment">a price</p></div>
<div class="card"><p class="term">(617) 555-0142</p><p class="def slot fragment">a phone number</p></div>
<div class="card"><p class="term">May 22</p><p class="def slot fragment">a date</p></div>
<div class="card"><p class="term">2026</p><p class="def slot fragment">a year</p></div>
<div class="card"><p class="term">1250 Main St.</p><p class="def slot fragment">an address</p></div>
<div class="card"><p class="term">$1,350</p><p class="def slot fragment">the rent</p></div>
</div>
<p class="cue fragment">Talk: What numbers did you use today?</p>""",
      "Partners, 2 minutes. Then collect a few on the board: bus number, a price at the store, a phone number, the time. "
      "Point out that we say each kind of number a different way. That is today's lesson.")

tiles = "".join(f'<div class="tile{" hot" if i in (12, 15, 18) else ""}"><p class="d">{i}</p><p class="w{" slot fragment" if i >= 11 else ""}">{bn.ONES[i]}</p></div>' for i in range(20))
slide("zero-19", head("SIDE 1 · 0 TO 19", "Learn these 20 words") + f'<div class="tiles">{tiles}</div>'
      + '<p class="small fragment">Orange = tricky spelling: twel<b>ve</b>, <b>fif</b>teen, eigh<b>teen</b> (one t).</p>',
      "0 to 10 show; each click fills in one word from 11 to 19 (ask the class first). Choral read, then pairs: one points, one says. 11 to 19 have their own names, so they must be memorized. "
      "Spelling traps in orange: twelve (not twelf), fifteen (not fiveteen), eighteen (one t).", cls="alt")

tens = "".join(f'<div class="tile{" hot" if t in (4, 5, 8) else ""}"><p class="d">{t * 10}</p><p class="w slot fragment">{bn.TENS[t]}</p></div>' for t in range(2, 10))
slide("tens", head("SIDE 1 · 20 TO 99", "Tens + ones: use a hyphen")
      + f'<div class="tiles" style="grid-template-columns:repeat(8,1fr)">{tens}</div>'
      + '<div style="display:flex;justify-content:center;gap:36px"><p class="huge">47 =</p><p class="huge k slot fragment">forty-seven</p></div>'
      + '<p class="small fragment" style="text-align:center">four · fourteen · <b>forty</b> (no u) &nbsp;·&nbsp; five · fifteen · <b>fifty</b> &nbsp;·&nbsp; eight · eighteen · <b>eighty</b></p>',
      "Rule: say the tens, add the ones with a hyphen. Only 21 to 99 get a hyphen, and not 30, 40, 50. "
      "Quick drill: write 23, 58, 91, 44 on the board and have students say them. Point out 'forty' loses the u.")

slide("teen-ty", head("SIDE 1 · 13 OR 30?", "Listen to the strong part") + """
<div class="grid2">
<div class="card" style="align-items:center"><p class="huge">13</p><p class="big">thir<b style="color:var(--blue)">TEEN</b></p><p class="def">long and strong at the <b>end</b></p></div>
<div class="card fragment" style="align-items:center"><p class="huge">30</p><p class="big"><b style="color:var(--orange)">THIR</b>ty</p><p class="def">strong at the <b>start</b></p></div>
</div>
<p class="small fragment">In a store: <b>fifteen</b> dollars = $15. <b>Fifty</b> dollars = $50. Ask again if you are not sure!</p>""",
      "Exaggerate the stress. Clap it: thir-TEEN (clap on the second beat), THIR-ty (clap on the first). "
      "Then go through 14/40, 15/50... with the class repeating. Teach the repair question: 'Sorry, one-five or five-oh?'")

pairs = "".join(f'<div class="pair">{a} <span class="lab">or</span> {b}</div>' for a, b in bn.TEEN_TY + [("$15", "$50")])
slide("p1", head("PART 1 · LISTEN AND CIRCLE", "13 or 30?") + f'<div class="pairs">{pairs}</div>'
      + '<p class="cue">Listen. Circle the number you hear.</p>',
      f"Read each one twice, in order: {', '.join(map(str, bn.TEEN_TY_SAY))}. "
      "Then flip it: a student reads one from each pair and the class holds up 1 finger (the teen) or 2 fingers (the ty).", cls="alt")


def hitpair(a, b, say):
    def m(x):
        return f'<p class="opt fragment">{x}</p>' if str(x) == str(say) else f'<p class="opt">{x}</p>'
    return f'<div class="pair">{m(a)}<p class="lab">or</p>{m(b)}</div>'


kp = "".join(hitpair(a, b, s) for (a, b), s in zip(bn.TEEN_TY + [("$15", "$50")], bn.TEEN_TY_SAY))
slide("p1-key", head("PART 1 · ANSWERS", "13 or 30?") + f'<div class="pairs">{kp}</div>',
      "One click per answer: the number you read turns blue. Ask who got each one before you click.", cls="alt")

dict_cards = "".join(f'<div class="card" style="align-items:center"><p class="def">{i}</p><p class="term slot fragment">{n}</p></div>'
                     for i, n in enumerate(bn.DICTATION, 1))
slide("p2", head("PART 2 · LISTEN AND WRITE", "Write the number you hear") + f'<div class="grid3">{dict_cards}</div>',
      f"Read each number twice: {', '.join(map(str, bn.DICTATION))}. "
      "Say them without 'and': 'nine hundred eight', not 'nine hundred and eight'. Click to reveal after each one or at the end.")

slide("hundreds", head("SIDE 1 · HUNDREDS", "Say the digit + hundred") + """
<div style="display:flex;justify-content:center;gap:36px"><p class="huge">705 =</p><p class="huge k slot fragment">seven hundred five</p></div>
<div class="grid3">
<div class="card fragment"><p class="term">No "s"</p><p class="def">seven <b>hundred</b><br><span class="x">seven hundreds</span></p></div>
<div class="card fragment"><p class="term">No "and"</p><p class="def">seven hundred five<br><span class="x">seven hundred and five</span></p></div>
<div class="card fragment"><p class="term">Zero? Skip it.</p><p class="def">705: the 0 says nothing</p></div>
</div>""",
      "Some students learned British English, which says 'seven hundred AND five'. Tell them they will hear it, and it is not wrong in the UK, "
      "but in the US (and in Number Tower) we don't say 'and' inside a number. We save 'and' for the cents: twelve dollars and fifty cents.")

slide("p3-key", head("PART 3 · ANSWERS", "Write the number in words")
      + rows([(n, words(n)) for n in bn.WRITE_SMALL], tight=True),
      "Numbers 1, 234, 567, 891 and 427 are from the old worksheet. Have students read their answers out loud before you click. "
      "Check the hyphens: thirty-four, sixty-seven, ninety-one, twenty-seven.", cls="alt")

slide("p4-key", head("PART 4 · ANSWERS", "Read the words. Write the number.")
      + '<div class="grid3">' + "".join(f'<div class="card"><p class="def">{words(n)}</p><p class="term slot fragment">{n}</p></div>'
                                       for n in bn.TO_DIGITS_SMALL) + "</div>",
      "Common mistake: two hundred eight written as 2008 or 28. Show that 'hundred' means 3 digits: 2-0-8.")

# ------------------------------------------------------------------ 2. big numbers
slide("commas", head("SIDE 2 · BIG NUMBERS", "Every comma has a name") + strip(1234567890123, reveal={"thousand": 2, "million": 3, "billion": 4, "trillion": 5})
      + '<p class="big fragment" data-fragment-index="1" style="text-align:center">Count 3 digits from the right. Write a comma.</p>',
      "Click 1: the rule. Clicks 2 to 5: the names appear right to left (thousand, million, billion, trillion). The colors are the same colors as Number Tower: teal = thousand, gold = million, rose = billion, blue = trillion. "
      "The last group (the ones) has no name. Ask: How many commas in a million? (2) In a billion? (3) In a trillion? (4)", cls="alt")

slide("read-big", head("SIDE 2 · HOW TO READ IT", "Group, then its name") + strip(3450000, reveal={"million": 1, "thousand": 2}) + """
<div style="display:flex;flex-direction:column;gap:20px">
<div class="step fragment" data-fragment-index="1"><p class="num">1</p><p>Read the group: <b>three</b> ➜ say its name: <b style="color:#7a5600">million</b></p></div>
<div class="step fragment" data-fragment-index="2"><p class="num">2</p><p>Next group: <b>four hundred fifty</b> ➜ <b style="color:#0b5f5f">thousand</b></p></div>
<div class="step fragment" data-fragment-index="3"><p class="num">3</p><p><b>000</b>? Say nothing. You're done.</p></div>
</div>""",
      "This is Number Tower's Floor 6 rule card, word for word. Do two more on the board together: 26,400 and 1,500,000.")

slide("p5-key", head("PART 5 · ANSWERS", "Write the commas")
      + rows([(f"{n}", f"{n:,} &nbsp;·&nbsp; {f'{n:,}'.count(',')} &nbsp;·&nbsp; {bn.NAMES[f'{n:,}'.count(',')]}") for n in bn.COMMAS]),
      "Each answer shows: the number with commas · how many commas · the first comma's name.", cls="alt")

slide("p6-key", head("PART 6 · ANSWERS", "Write the number in words")
      + rows([(f"{n:,}", words(n)) for n in bn.WRITE_BIG], tight=True),
      "Number 5 (1,234,567) is the big one. Read it as a class, one group at a time, pointing at each comma.")

slide("p7-key", head("PART 7 · ANSWERS", "Read the words. Write the number.")
      + '<div class="grid2">' + "".join(f'<div class="card"><p class="def">{words(n)}</p><p class="term slot fragment">{n:,}</p></div>'
                                       for n in bn.TO_DIGITS_BIG) + "</div>",
      "600,500 is the trap: six hundred thousand five hundred. Students often write 600,000,500 or 6,500.", cls="alt")

fixc = "".join(f'<div class="card" style="padding:18px 32px"><p class="def"><b style="color:var(--ink)">{n:,}</b> &nbsp; <span class="x">{w.replace("<u>", "").replace("</u>", "")}</span></p>'
               f'<p class="ans slot fragment">{"three million dollars" if n == 3000000 else words(n)}</p></div>' for n, w, _ in bn.FIX)
slide("p8-key", head("PART 8 · FIX THE MISTAKE", "One mistake each") + f'<div class="grid2">{fixc}</div>',
      "Before each click, ask: What's wrong? Answers: say 'hundred' · no s on million · forty has no u · no s on hundred · hyphen in twenty-six · no 'and' in the middle.")

# ------------------------------------------------------------------ 3. years + order words
slide("years", head("SIDE 3 · YEARS", "Split the year in two") + """
<div class="grid2">
<div class="card"><p class="def">Before 2000</p>
<div class="yr"><p>1984 =</p><p class="slot fragment">nineteen eighty-four</p></div>
<div class="yr"><p>1900 =</p><p class="slot fragment">nineteen hundred</p></div>
<div class="yr"><p>1901 =</p><p class="slot fragment">nineteen oh-one</p></div></div>
<div class="card"><p class="def">2000 and after</p>
<div class="yr"><p>2005 =</p><p class="slot fragment">two thousand five</p></div>
<div class="yr"><p>2010 =</p><p class="slot fragment">twenty ten<br>or two thousand ten</p></div>
<div class="yr"><p>2026 =</p><p class="slot fragment">twenty twenty-six<br>or two thousand twenty-six</p></div></div>
</div>
<p class="small fragment">No commas in years: <b>2026</b>, not 2,026.</p>""",
      "From the old worksheet, with BC/AD left out (not needed for this level). 2000 to 2009 always use 'two thousand': two thousand eight, never 'twenty oh-eight' in normal speech.")

slide("p9-key", head("PART 9 · ANSWERS", "Write the year in words")
      + rows([(y, year_words(y)) for y in bn.YEARS], tight=True),
      "Have students read each year out loud before you click.", cls="alt")

slide("p10", head("PART 10 · WHICH YEAR?", "Listen and circle")
      + '<div class="pairs" style="grid-template-columns:repeat(3,1fr)">' + "".join(hitpair(a, b, y) for (a, b), y in zip(bn.YEAR_PAIRS, bn.YEAR_SAY)) + "</div>"
      + '<p class="small">Same as 13 or 30: nineteen <b>FIF</b>ty or nineteen fif<b>TEEN</b>?</p>',
      f"Read each year twice: {', '.join(map(str, bn.YEAR_SAY))}. Then click: the year you read turns blue.")

slide("ordinals", head("SIDE 3 · ORDER WORDS", "First, second, third…") + """
<div class="grid4">
<div class="card" style="align-items:center"><p class="term">1st</p><p class="ans slot fragment">first</p></div>
<div class="card" style="align-items:center"><p class="term">2nd</p><p class="ans slot fragment">second</p></div>
<div class="card" style="align-items:center"><p class="term">3rd</p><p class="ans slot fragment">third</p></div>
<div class="card" style="align-items:center"><p class="term">4th</p><p class="ans slot fragment">fourth</p></div>
</div>
<p class="big fragment">After 3rd, add <b style="color:var(--blue)">-th</b>: sixth, seventh, tenth…</p>
<p class="fragment">We use them for <b>dates</b> (May 22nd), <b>floors</b> (the 5th floor), <b>birthdays</b> (my 40th birthday), and <b>places</b> (2nd place).</p>""",
      "Ask: What floor do you live on? What place did your team finish? Get the words in their mouths before the spelling slide.")

traps = [("5th", "fifth"), ("8th", "eighth"), ("9th", "ninth"), ("12th", "twelfth"), ("20th", "twentieth"),
         ("21st", "twenty-first"), ("22nd", "twenty-second"), ("23rd", "twenty-third")]
slide("p11", head("PART 11 · WATCH OUT", "Tricky order words")
      + '<div class="grid4">' + "".join(f'<div class="card" style="align-items:center"><p class="term">{a}</p><p class="ans slot fragment">{b}</p></div>' for a, b in traps) + "</div>"
      + '<p class="small fragment">-ty ➜ -tieth: twen<b>ty</b> ➜ twen<b>tieth</b>, thir<b>ty</b> ➜ thir<b>tieth</b>. After 20: only the last word changes.</p>',
      "The old worksheet had '23th'. The right ending is 23rd. Rule: look at the last digit: 1 = st, 2 = nd, 3 = rd, except 11th, 12th, 13th. "
      "Full answers for Part 11 are on the answer key.", cls="alt")

# ------------------------------------------------------------------ 4. real life
slide("dates", head("PART 12 · DATES", "Dates use order words")
      + '<p class="big">We write <b>May 22</b>. We say May <span class="k">twenty-second</span>.</p>'
      + rows([(f"{m} {d}", f"{m} {ordinal(d)}") for m, d in bn.DATES], tight=True)
      + '<p class="cue fragment">Ask 3 people: When is your birthday? &nbsp;"My birthday is March third."</p>',
      "Last row on the worksheet is their own birthday. Walk around and listen for 'March three' (should be 'March third').")

prices = [(p, f'{short}<br>{long}') for p, short, long in bn.PRICES]
slide("p13", head("PART 13 · PRICES", "Two ways to say it") + rows(prices, tight=True)
      + '<p class="small fragment">"And" goes before the <b>cents</b>, never inside the number.</p>',
      "Short way = what the cashier says. $1,200 = 'twelve hundred' is very common for rent and big prices. "
      "Tie back to 13/30: 'four fifteen' ($4.15) vs 'four fifty' ($4.50).", cls="alt")

slide("p14", head("PART 14 · PAY THE RENT", "Write a check") + f"""
<div class="check">
<div class="line"><span>Pay to the order of</span><span class="fillin">Ms. Lopez</span><span class="amt">$ 1,350.00</span></div>
<div class="line"><span class="fillin slot fragment">{words(bn.CHECK_AMOUNT).capitalize()} and 00/100</span><span>dollars</span></div>
<div class="line"><span>For: <b>December rent</b></span><span style="flex:1"></span><span>Sign:</span><span class="fillin" style="flex:0 0 360px"></span></div>
</div>
<p class="small">Checks use words so no one can change the number. The cents go at the end: <b>and 00/100</b>.</p>""",
      "This is Number Tower's 'Write a check' shop. Many landlords still want a check or money order. Ask: Why words and not numbers? (So no one can add a zero.)")

slide("p15", head("PART 15 · TALK", "Ask a partner") + """
<div class="grid2">
<div class="card"><p class="term">When is your birthday?</p><p class="def fragment">My birthday is June fifth.</p></div>
<div class="card"><p class="term">What floor do you live on?</p><p class="def fragment">I live on the third floor.</p></div>
<div class="card"><p class="term">What year did you start English class?</p><p class="def fragment">I started in twenty twenty-four.</p></div>
<div class="card"><p class="term">How much is a coffee near your house?</p><p class="def fragment">It's about two fifty.</p></div>
</div>""",
      "Write the partner's answer. Pairs switch after 3 minutes. Listen for ordinals (fifth, third) and years.", cls="alt")

slide("p16", head("PART 16 · PHONE NUMBERS", "One number at a time")
      + '<p class="huge" style="text-align:center">(617) 555-0142</p>'
      + '<p class="big slot fragment" style="margin:0 auto">six one seven · five five five · oh one four two</p>'
      + '<div class="grid2"><div class="card fragment"><p class="term">0 = "oh"</p><p class="def">Stop a little at each dash.</p></div>'
      + '<div class="card fragment"><p class="term">18 = "one eight"</p><p class="def">Not eighteen in a phone number.</p></div></div>',
      f"Dictation, read twice each: {' · '.join(bn.PHONES)}. 555 numbers are not real. "
      "Then partners ask: What's your phone number? (They can make one up.)")

slide("p17", head("PART 17 · ADDRESSES", "House numbers split like years") + rows(bn.ADDRESSES, tight=True),
      "Zero in the middle is 'oh' (three oh five). Round hundreds use 'hundred' (twenty-two hundred). Ask: What's your street number? Only if they want to share; they can use the school's address.", cls="alt")

slide("p18", head("PART 18 · POINTS, PERCENTS, PARTS", "Numbers at the store") + rows(bn.POINTS, tight=True),
      "Massachusetts sales tax is 6.25%. Ask: 50% off a $40 jacket. How much? ($20) 25% off $40? ($30).")

total = sum(c for _, c in bn.BUDGET)
left = bn.INCOME - total
slide("p19", head("PART 19 · MANDY'S BUDGET", f"She earns ${bn.INCOME:,} a month") + rows([
    ("Spends", f"${total:,} &nbsp; {words(total)} dollars"),
    ("Left", f"${left:,} &nbsp; {words(left)} dollars"),
    ("1 year", f"${left * 12:,} &nbsp; {words(left * 12)} dollars")]) + '<p class="cue fragment">Talk: How can Mandy save more? She should…</p>',
      f"Costs: {', '.join(f'{n} ${c:,}' for n, c in bn.BUDGET)}. Total ${total:,}. "
      "Ties to this week's Spending + Budgeting vocab. Students write each answer as a number and in words.", cls="alt")

bingo = "".join(f'<div class="card"><p class="term">{n:,}</p></div>' if n != 2026 else '<div class="card"><p class="term">2026</p></div>' for n in bn.BINGO)
slide("p20", head("PART 20 · NUMBER BINGO", "Pick 9. Listen. 3 in a row!") + f'<div class="bingo">{bingo}</div>',
      "Call these in words, in this order (each twice): " + ", ".join(f"{n:,}" if n != 2026 else "2026 (say twenty twenty-six)" for n in bn.BINGO_CALL)
      + ". The pairs (13/30, 15/50, 18/80, 115/150, 1,300/30,000/300,000) make it a real listening test. Winner reads their row out loud.")

# ------------------------------------------------------------------ 5. Number Tower
floors = [  # (number, title, sample, family) from src/lib/number-tower/floors.ts
    (8, "Trillions", "1,500,000,000,000", "trillion"), (7, "Billions", "4,200,000,000", "billion"),
    (6, "Millions", "3,450,000", "million"), (5, "Hundred thousands", "350,000", "thousand"),
    (4, "Thousands", "26,400", "thousand"), (3, "Hundreds", "705", "ones"),
    (2, "13 or 30?", "13·30", "ones"), (1, "0 to 99", "47", "ones")]
fl = "".join(f'<div class="floor"><p class="fn" style="background:{FAM[fam][0]}">{n}</p><p class="ft">{t}</p><p class="fs">{s}</p></div>'
             for n, t, s, fam in floors)
slide("number-tower", f"""<div style="display:grid;grid-template-columns:6fr 5fr;gap:56px;flex:1">
<div style="display:flex;flex-direction:column;gap:10px">
<div class="roof"><div><p class="rs" style="color:#e2b33c;font-weight:700">ROOFTOP</p><p class="rt">Number Master</p></div><p class="rs">Every floor mixed · +50 bonus</p></div>
{fl}
<p style="font-size:26px;font-weight:700;margin-top:6px">Main Street</p>
<div class="shops"><p class="shop">Prices</p><p class="shop">Years</p><p class="shop">Dates</p><p class="shop">Write a check</p></div>
</div>
<div style="display:flex;flex-direction:column;gap:36px">
<div class="band"><p class="eye">NOW PLAY</p><p class="t">Number Tower</p></div>
<div class="howto" style="display:flex;flex-direction:column;gap:20px">
<p><b>Course Map</b> ➜ Spending + Budgeting ➜ <b>Number Tower: Numbers Through Trillions</b></p>
<p class="fragment">Start at the bottom and climb. <b>Every floor is open.</b></p>
<p class="fragment">Everything from today is a floor: 13 or 30, hundreds, every comma, prices, years, dates, and checks.</p>
</div>
</div>
</div>""",
      "Floors, titles and samples are copied from the app (src/lib/number-tower/floors.ts). Floors 1 to 8 are the tower; Main Street has the 4 shops; the rooftop is Number Master (every floor mixed, +50 bonus). "
      "Finishing Millions, Billions and Trillions marks the Course Map item done. Have students open it on their phones and start Floor 1 together.",
      cls="nt")

order = [sid for sid, _ in SLIDES]
for sid, html in SLIDES:
    (ROOT / f"project/slides/{sid}.html").write_text(html)
(ROOT / "project/deck.css").write_text(CSS)
deck = {
    "v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-03T15:00:00Z"}, "lists": "css",
    "format": {"v": 1, "shared": ["project/deck.css"]},
    "title": "English Numbers: 0 to a Trillion", "cover": "cover", "order": order,
    "sections": {
        "s1": {"description": "Warm up, then 0 to 999: teen or ty, hyphens, hundreds (Side 1).", "start": "cover"},
        "s2": {"description": "Big numbers: every comma has a name (Side 2).", "start": "commas"},
        "s3": {"description": "Years and order words (Side 3).", "start": "years"},
        "s4": {"description": "Numbers in real life: dates, prices, checks, phones, addresses, percents, a budget, bingo.", "start": "dates"},
        "s5": {"description": "Play Number Tower.", "start": "number-tower"},
    },
    "faces": {"lexend": {"family": "Lexend", "href": "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap"}},
    "designSystems": [],
}
(ROOT / "project/deck.json").write_text(json.dumps(deck, ensure_ascii=False))
print(len(order), "slides:", " ".join(order))
