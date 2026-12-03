#!/usr/bin/env python3
"""Week 12 (Spending + Budgeting): English Numbers, 0 to a trillion.

Rebuilt from Marlana's old "English Numbers" Google Doc, matched to Number Tower's
rules (src/lib/number-tower/): American English, NO "and" inside whole numbers,
a hyphen for 21-99, no "s" on hundred/thousand/million, every comma has a name.

  numbers-worksheet.html/.pdf   3 sheets, print double-sided (6 sides)
  numbers-key.html/.pdf         same pages, answers filled in + teacher script

    python3 build-numbers.py
Needs Google Chrome (for the PDFs) and pdfinfo.
"""
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONT = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
        '<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">')

# ---------------------------------------------------------------- number words (same rules as number-tower/words.ts)
ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
        "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
NAMES = ["", "thousand", "million", "billion", "trillion"]


def under100(n):
    return ONES[n] if n < 20 else TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])


def group(n):
    parts = []
    if n >= 100:
        parts.append(ONES[n // 100] + " hundred")
    if n % 100:
        parts.append(under100(n % 100))
    return " ".join(parts)


def words(n):
    if n == 0:
        return "zero"
    out, i = [], 0
    while n:
        n, g = divmod(n, 1000)
        if g:
            out.insert(0, group(g) + (" " + NAMES[i] if NAMES[i] else ""))
        i += 1
    return " ".join(out)


ORD_EXCEPT = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth",
              "nine": "ninth", "twelve": "twelfth"}


def ordinal(n):
    w = words(n)
    parts = re.split(r"([ -])", w)
    last = parts[-1]
    if last in ORD_EXCEPT:
        last = ORD_EXCEPT[last]
    elif last.endswith("y"):
        last = last[:-1] + "ieth"
    else:
        last += "th"
    return "".join(parts[:-1]) + last


def suffix(n):
    if n % 100 in (11, 12, 13):
        return "th"
    return {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")


def year_words(y):
    if y % 1000 < 10 and y >= 2000:          # 2000-2009
        return words(y)
    hi, lo = divmod(y, 100)
    if lo == 0:
        return words(hi) + " hundred"
    if lo < 10:
        return words(hi) + " oh-" + ONES[lo]
    return words(hi) + " " + words(lo)


# ---------------------------------------------------------------- data
TEEN_TY = [(13, 30), (14, 40), (15, 50), (16, 60), (17, 70), (18, 80), (19, 90)]
TEEN_TY_SAY = [30, 14, 50, 16, 70, 18, 90, "$15"]  # what the teacher reads (last row is $15 / $50)
DICTATION = [47, 86, 112, 365, 908, 750]
WRITE_SMALL = [1, 12, 40, 234, 567, 891, 427, 705]          # 1, 234, 567, 891, 427 are from the old worksheet
COMMAS = [4500, 72000, 350000, 1250000, 6000000000]
WRITE_BIG = [2500, 26400, 350000, 3450000, 1234567]
FIX = [  # (number, wrong, why)
    (1000567, "one million five sixty-seven", "say hundred"),
    (3000000, "three <u>millions</u> dollars", "three million dollars"),
    (40, "<u>fourty</u>", "spelling"),
    (700, "seven <u>hundreds</u>", "no s"),
    (26000, "<u>twenty six</u> thousand", "hyphen"),
    (2500, "two thousand <u>and</u> five hundred", "no and"),
]
YEARS = [1995, 1960, 1776, 2008, 2020, 2030]
ORDINALS = list(range(6, 26)) + [30, 40, 50, 60, 70, 80, 90, 100, 101, 102, 103]
DATES = [("January", 1), ("July", 4), ("November", 26), ("December", 25)]
PRICES = [("$4.99", "four ninety-nine", "four dollars and ninety-nine cents"),
          ("$12.50", "twelve fifty", "twelve dollars and fifty cents"),
          ("$1.25", "a dollar twenty-five", "one dollar and twenty-five cents"),
          ("$1,200", "twelve hundred", "one thousand two hundred dollars")]
CHECK_AMOUNT = 1350
INTERVIEW = [
    ("When is your birthday?", "My birthday is ______ ______ (order word)."),
    ("What floor do you live on?", "I live on the ______ floor."),
    ("What year did you start English class?", "I started in ______."),
    ("How much is a coffee near your house?", "It's about ______."),
]

TO_DIGITS_SMALL = [63, 208, 999, 330, 81, 450]
TO_DIGITS_BIG = [85000, 600500, 4200000, 1000000000]
YEAR_PAIRS = [(1915, 1950), (2013, 2030), (1918, 1980), (2014, 2040), (1960, 1916)]
YEAR_SAY = [1950, 2013, 1980, 2040, 1916]
PHONES = ["(617) 555-0142", "(857) 555-3090", "(781) 555-1818"]   # 555 numbers are not real
ADDRESSES = [("18 Elm Street", "eighteen Elm Street"),
             ("305 Centre Street", "three oh five Centre Street"),
             ("1250 Main Street", "twelve fifty Main Street"),
             ("2200 Washington Street", "twenty-two hundred Washington Street"),
             ("Apt. 4B", "apartment four B")]
POINTS = [("50% off", "fifty percent off"),
          ("6.25% sales tax", "six point two five percent sales tax"),
          ("0.5 miles", "zero point five miles (half a mile)"),
          ("3.5 hours", "three point five hours (three and a half hours)"),
          ("½ price", "half price"),
          ("¼ of the pizza", "a quarter of the pizza")]
INCOME = 2850
BUDGET = [("Rent", 1350), ("Food", 480), ("Phone", 65), ("Bus pass", 90), ("Electric bill", 112), ("Other", 200)]
BINGO = [13, 30, 15, 50, 18, 80, 115, 150, 1300, 1500, 3000, 13000, 30000, 300000, 1000000, 1500000, 2026, 99]
BINGO_CALL = [30, 1500, 18, 300000, 115, 2026, 13000, 50, 1000000, 99, 13, 150, 3000, 80, 1500000, 15, 30000, 1300]

# ---------------------------------------------------------------- html
CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif; color: #000; background: #fff;
       font-size: 14px; line-height: 1.35; }
.page { width: 8.5in; height: 11in; padding: 0.45in 0.55in; display: flex; flex-direction: column;
        overflow: hidden; page-break-after: always; break-after: page; }
@media screen { body { background: #e6e6e6; padding: 24px 0; }
  .page { background: #fff; margin: 0 auto 24px; box-shadow: 0 1px 4px rgba(0,0,0,.25); } }
@media print { @page { size: letter portrait; margin: 0; } }
.header-row { display: flex; justify-content: space-between; align-items: baseline;
              border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
h1 { font-size: 26px; } h1 small { font-size: 15px; font-weight: normal; }
h2 { font-size: 17px; margin: 9px 0 4px; }
h2 .n { display: inline-block; background: #000; color: #fff; border-radius: 4px; padding: 0 7px; margin-right: 6px; }
.how { font-size: 13.5px; margin-bottom: 5px; }
.name { font-size: 14px; white-space: nowrap; }
.box { border: 1.5px solid #000; border-radius: 6px; padding: 7px 12px; margin-bottom: 6px; }
.note { border: 1.5px dashed #000; border-radius: 6px; padding: 6px 12px; font-size: 13px; margin: 8px 0 4px; }
table { width: 100%; border-collapse: collapse; }
td, th { border: 1.5px solid #000; padding: 4px 8px; vertical-align: middle; text-align: left; }
th { background: #eee; font-size: 13px; }
.ref td { font-size: 13px; padding: 2px 6px; text-align: center; } .ref td b { font-size: 15px; }
.rules { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 6px 0 2px; }
.rules div { border: 1.5px solid #000; border-radius: 6px; padding: 5px 8px; font-size: 12.5px; }
.rules b.t { display: block; font-size: 13.5px; }
.pairs { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; }
.pairs div { border: 1.5px solid #000; border-radius: 6px; padding: 6px 2px; text-align: center; font-size: 15.5px; white-space: nowrap; font-weight: bold; }
.circ { border: 2px solid #1d4ed8; border-radius: 999px; padding: 0 4px; }
.grid6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.grid6 div { border: 1.5px solid #000; border-radius: 6px; height: 36px; display: flex; align-items: flex-end; padding: 3px 6px; }
.grid6 div span.n { font-size: 11px; font-weight: bold; align-self: flex-start; margin-right: 6px; }
.grid6.tall { grid-template-columns: repeat(3, 1fr); } .grid6.tall div { height: 58px; flex-direction: column; align-items: flex-start; justify-content: space-between; }
.wd { font-size: 13.5px; font-weight: bold; }
.num { width: 26px; text-align: center; font-weight: bold; }
.w td { height: 28px; } .w td.big { width: 17%; font-weight: bold; font-size: 15px; text-align: right; }
.ans-fill { font-family: "Comic Sans MS", "Bradley Hand", cursive; color: #1d4ed8; font-weight: bold; }
.blank { display: inline-block; border-bottom: 1.5px solid #000; min-width: 120px; height: 18px; }
.line { border-bottom: 1.5px solid #000; height: 26px; }
.chart { display: flex; justify-content: center; gap: 4px; margin: 4px 0 2px; }
.chart .g { display: flex; flex-direction: column; align-items: center; }
.chart .d { font-size: 24px; font-weight: bold; border: 2px solid #000; border-radius: 6px; padding: 0 8px; letter-spacing: 3px; }
.chart .c { font-size: 26px; font-weight: bold; align-self: flex-start; padding-top: 4px; }
.chart .l { font-size: 13px; font-weight: bold; margin-top: 4px; }
.ord { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 18px; }
.ord div { display: flex; align-items: flex-end; height: 24px; border-bottom: 1.5px solid #000; font-size: 13px; }
.ord div b { width: 50px; flex: none; }
.check { border: 2px solid #000; border-radius: 8px; padding: 10px 14px; font-size: 13px; background: #fafafa; }
.check .r { display: flex; align-items: flex-end; gap: 8px; margin-top: 8px; }
.check .u { border-bottom: 1.5px solid #000; flex: 1; height: 20px; }
.check .amt { border: 1.5px solid #000; padding: 2px 8px; font-weight: bold; min-width: 110px; text-align: center; background: #fff; }
.bingo { display: grid; grid-template-columns: repeat(3, 1fr); width: 60%; margin: 4px auto 0; border: 2px solid #000; }
.bingo .bc { height: 70px; border: 1.5px solid #000; }
.budget td { padding: 4px 8px; }
.two { display: flex; gap: 14px; } .two > div { flex: 1; }
.spacer { flex: 1; }
.foot { font-size: 11px; color: #444; text-align: right; }
.script { font-size: 12px; border: 1.5px solid #1d4ed8; color: #1d4ed8; border-radius: 6px; padding: 4px 10px; margin: 4px 0; }
"""


PART = [0]


def nxt():
    PART[0] += 1
    return PART[0]


def fill(answer, key, width=120):
    return f'<span class="ans-fill">{answer}</span>' if key else f'<span class="blank" style="min-width:{width}px"></span>'


def header(title, sub, key):
    tag = "ANSWER KEY" if key else 'Name: <span class="blank" style="min-width:170px"></span>'
    return (f'<div class="header-row"><h1>{title} <small>{sub}</small></h1>'
            f'<span class="name">{tag}</span></div>')


def foot(n):
    return f'<div class="spacer"></div><div class="foot">Week 12 · English Numbers · Side {n}</div>'


def side1(key):
    cells = [f"<td><b>{i}</b><br>{ONES[i]}</td>" for i in range(20)]
    rows = "".join("<tr>" + "".join(cells[r * 10:(r + 1) * 10]) + "</tr>" for r in range(2))
    tens = "<tr>" + "".join(f"<td><b>{t * 10}</b><br>{TENS[t]}</td>" for t in range(2, 10)) + \
           '<td><b>100</b><br>one hundred</td><td><b>1,000</b><br>one thousand</td></tr>'
    pairs = []
    for (a, b), say in zip(TEEN_TY + [("$15", "$50")], TEEN_TY_SAY):
        def mark(x):
            return f'<span class="circ">{x}</span>' if key and str(x) == str(say) else str(x)
        pairs.append(f"<div>{mark(a)} &nbsp;/&nbsp; {mark(b)}</div>")
    dict_cells = "".join(f'<div><span class="n">{i}</span>{fill(n, key, 0) if key else ""}</div>'
                         for i, n in enumerate(DICTATION, 1))
    script = (f'<div class="script"><b>Teacher reads:</b> Part 1: {", ".join(map(str, TEEN_TY_SAY))}. '
              f'Part 2: {", ".join(map(str, DICTATION))}.</div>') if key else ""
    w = "".join(f'<tr><td class="num">{i}</td><td class="big">{n:,}</td><td>{fill(words(n), key, 0) if key else ""}</td></tr>'
                for i, n in enumerate(WRITE_SMALL, 1))
    digits = "".join(f'<div><span class="n">{i}</span><span class="wd">{words(n)}</span>{fill(n, key, 140)}</div>'
                     for i, n in enumerate(TO_DIGITS_SMALL, 1))
    return f"""<div class="page">
{header("English Numbers", "· 0 to 999", key)}
<table class="ref">{rows}{tens}</table>
<div class="rules">
<div><b class="t">1. Tens + ones: use a hyphen</b>47 = forty<b>-</b>seven<br>21 to 99 (not 30, 40, 50…)</div>
<div><b class="t">2. Hundreds: no "s", no "and"</b>705 = seven <b>hundred</b> five<br>Zero in the middle? Skip it.</div>
<div><b class="t">3. Watch the spelling</b><b>four</b>, <b>four</b>teen, but <b>forty</b><br>twelve · fifteen · eighteen</div>
</div>
{script}
<h2><span class="n">{nxt()}</span>13 or 30? Listen and circle.</h2>
<p class="how">-<b>TEEN</b> is long and strong at the end: thir<b>TEEN</b>. -<b>ty</b> is strong at the start: <b>THIR</b>ty.</p>
<div class="pairs">{"".join(pairs)}</div>

<h2><span class="n">{nxt()}</span>Listen and write the number.</h2>
<div class="grid6">{dict_cells}</div>

<h2><span class="n">{nxt()}</span>Write the number in words.</h2>
<table class="w">{w}</table>

<h2><span class="n">{nxt()}</span>Read the words. Write the number.</h2>
<div class="grid6 tall">{digits}</div>
{foot(1)}
</div>"""


def side2(key):
    commas = "".join(
        f'<tr><td class="num">{i}</td><td class="big" style="text-align:left">{n}</td>'
        f'<td>{fill(f"{n:,}", key, 0) if key else ""}</td>'
        f'<td style="text-align:center">{fill(f"{n:,}".count(","), key, 0) if key else ""}</td>'
        f'<td>{fill(NAMES[f"{n:,}".count(",")], key, 0) if key else ""}</td></tr>'
        for i, n in enumerate(COMMAS, 1))
    big = "".join(f'<tr><td class="num">{i}</td><td class="big">{n:,}</td><td>{fill(words(n), key, 0) if key else ""}</td></tr>'
                  for i, n in enumerate(WRITE_BIG, 1))
    fix = "".join(f'<tr><td class="num">{i}</td><td class="big">{n:,}</td><td style="width:36%">❌ {wrong}</td>'
                  f'<td>{fill(why if why.startswith("three") else words(n), key, 0) if key else ""}</td></tr>'
                  for i, (n, wrong, why) in enumerate(FIX, 1))
    bigdig = "".join(f'<div><span class="n">{i}</span><span class="wd">{words(n)}</span>{fill(f"{n:,}", key, 200)}</div>'
                     for i, n in enumerate(TO_DIGITS_BIG, 1))
    groups = [("1", "trillion"), ("234", "billion"), ("567", "million"), ("890", "thousand"), ("123", "")]
    chart = '<span class="c">,</span>'.join(
        f'<div class="g"><span class="d">{d}</span><span class="l">'
        f'{(fill(l, key) if key else '<span class="blank" style="min-width:76px;height:18px"></span>') if l else "&nbsp;"}</span></div>'
        for d, l in groups)
    return f"""<div class="page">
{header("English Numbers", "· Big numbers", key)}
<div class="box">
<b>Every comma has a name.</b> Write each name: <b>thousand · million · billion · trillion</b>
<div class="chart">{chart}</div>
<b>How to read it:</b> read the group ➜ say the comma's name ➜ next group. <b>000</b>? Say nothing.<br>
3,450,000 = <b>three million</b> · <b>four hundred fifty thousand</b> &nbsp;(000 = say nothing)
</div>

<h2><span class="n">{nxt()}</span>Write the commas.</h2>
<table class="w"><tr><th></th><th>Number</th><th>With commas</th><th style="text-align:center">How many commas?</th><th>The first comma's name</th></tr>{commas}</table>

<h2><span class="n">{nxt()}</span>Write the number in words.</h2>
<table class="w">{big}</table>

<h2><span class="n">{nxt()}</span>Read the words. Write the number with commas.</h2>
<div class="grid6 tall" style="grid-template-columns:repeat(2,1fr);gap:4px 6px">{bigdig}</div>

<h2><span class="n">{nxt()}</span>Fix the mistake.</h2>
<p class="how">Each one has <b>one</b> mistake. Write it correctly.</p>
<table class="w">{fix}</table>
{foot(2)}
</div>"""


def side3(key):
    years = "".join(f'<tr><td class="num">{i}</td><td class="big">{y}</td><td>{fill(year_words(y), key, 0) if key else ""}</td></tr>'
                    for i, y in enumerate(YEARS, 1))
    def ym(y, say):
        return f'<span class="circ">{y}</span>' if key and y == say else str(y)
    ypairs = "".join(f"<div>{ym(a, say)} &nbsp;/&nbsp; {ym(b, say)}</div>" for (a, b), say in zip(YEAR_PAIRS, YEAR_SAY))
    ords = "".join(f'<div><b>{n}{suffix(n)}</b>{fill(ordinal(n), key, 0) if key else ""}</div>' for n in ORDINALS)
    return f"""<div class="page">
{header("English Numbers", "· Years + order words", key)}
<div class="two">
<div class="box"><b>Years before 2000: split it in two</b><br>
1984 = <b>nineteen eighty-four</b><br>1900 = <b>nineteen hundred</b><br>1901 = <b>nineteen oh-one</b></div>
<div class="box"><b>2000 and after</b><br>
2000 = <b>two thousand</b> &nbsp; 2005 = <b>two thousand five</b><br>
2010 = <b>twenty ten</b> or two thousand ten<br>2026 = <b>twenty twenty-six</b> or two thousand twenty-six</div>
</div>
<p class="how">No commas in years: write <b>2026</b>, not 2,026.</p>

<h2><span class="n">{nxt()}</span>Write the year in words.</h2>
<table class="w">{years}</table>

<h2><span class="n">{nxt()}</span>Which year? Listen and circle.</h2>
<div class="pairs" style="grid-template-columns:repeat(5,1fr)">{ypairs}</div>

<h2><span class="n">{nxt()}</span>Order words</h2>
<div class="box"><b>Order words</b> say the place: first, second, third. We use them for <b>dates</b> (May 22nd),
<b>floors</b> (the 5th floor), <b>birthdays</b> (my 40th birthday) and <b>places</b> (She finished in 2nd place).<br>
<b>1st</b> first · <b>2nd</b> second · <b>3rd</b> third · <b>4th</b> fourth · <b>5th</b> fifth. After that, add <b>-th</b>.<br>
Watch out: fi<b>f</b>th · eigh<b>t</b>h · nin<b>t</b>h · twel<b>f</b>th · twent<b>ieth</b> (y ➜ ieth) · 21<b>st</b>, 22<b>nd</b>, 23<b>rd</b></div>
<div class="ord">{ords}</div>
{foot(3)}
</div>"""


def side4(key):
    dates = "".join(
        f'<tr><td class="num">{i}</td><td class="big" style="text-align:left">{m} {d}</td>'
        f'<td>{fill(f"{m} {ordinal(d)} &nbsp;({d}{suffix(d)})", key, 0) if key else ""}</td></tr>'
        for i, (m, d) in enumerate(DATES, 1))
    dates += f'<tr><td class="num">{len(DATES) + 1}</td><td class="big" style="text-align:left">My birthday</td><td></td></tr>'
    prices = "".join(f'<tr><td class="num">{i}</td><td class="big">{p}</td><td>{fill(short, key, 0) if key else ""}</td>'
                     f'<td>{fill(long, key, 0) if key else ""}</td></tr>' for i, (p, short, long) in enumerate(PRICES, 1))
    inter = "".join(f'<tr><td style="width:36%"><b>{q}</b><br><span style="font-size:12px">{a}</span></td>'
                    f'<td>{"<span class=ans-fill>Answers will vary.</span>" if key and i == 0 else ""}</td></tr>'
                    for i, (q, a) in enumerate(INTERVIEW))
    amount = words(CHECK_AMOUNT).capitalize() + " and 00/100"
    return f"""<div class="page">
{header("English Numbers", "· Numbers in real life", key)}
<h2><span class="n">{nxt()}</span>Dates: say the order word.</h2>
<p class="how">We <b>write</b> May 22. We <b>say</b> May twenty-<b>second</b>.</p>
<table class="w">{dates}</table>

<h2><span class="n">{nxt()}</span>Prices: two ways to say it.</h2>
<table class="w"><tr><th></th><th>Price</th><th>Short (in a store)</th><th>Long (full)</th></tr>{prices}</table>

<h2><span class="n">{nxt()}</span>Pay the rent: write a check.</h2>
<p class="how">Your rent is <b>${CHECK_AMOUNT:,}.00</b>. Write the amount in words. Checks use words so no one can change the number.</p>
<div class="check">
<div class="r"><span>Pay to the order of</span><span class="u">{'<span class="ans-fill">Ms. Lopez</span>' if key else ""}</span><span class="amt">$ {f"{CHECK_AMOUNT:,}.00" if key else "&nbsp;"}</span></div>
<div class="r"><span class="u">{f'<span class="ans-fill">{amount}</span>' if key else ""}</span><span>dollars</span></div>
<div class="r"><span>For: <b>December rent</b></span><span style="flex:1"></span><span>Sign:</span><span class="u" style="flex:0 0 180px"></span></div>
</div>
<p class="how" style="margin-top:4px">Pay to: <b>Ms. Lopez</b>. The cents go at the end: <b>and 00/100</b>. No "and" in the middle of the number.</p>

<h2><span class="n">{nxt()}</span>Talk with a partner. Write their answers.</h2>
<table class="w">{inter}</table>
<div class="note"><b>Check your numbers:</b> ☐ hyphen for 21–99 &nbsp; ☐ no "s" on hundred / thousand / million &nbsp;
☐ no "and" in the middle &nbsp; ☐ f<b>o</b>rty, not fourty</div>
{foot(4)}
</div>"""


def side5(key):
    phones = "".join(f'<div><span class="n">{i}</span>{fill(p, key, 0) if key else ""}</div>' for i, p in enumerate(PHONES, 1))
    script = f'<div class="script"><b>Teacher reads:</b> {" · ".join(PHONES)}</div>' if key else ""
    addr = "".join(f'<tr><td class="num">{i}</td><td class="big" style="text-align:left;width:30%">{a}</td>'
                   f'<td>{fill(say, key, 0) if key else ""}</td></tr>' for i, (a, say) in enumerate(ADDRESSES, 1))
    pts = "".join(f'<tr><td class="num">{i}</td><td class="big" style="text-align:left;width:24%">{a}</td>'
                  f'<td>{fill(say, key, 0) if key else ""}</td></tr>' for i, (a, say) in enumerate(POINTS, 1))
    return f"""<div class="page">
{header("English Numbers", "· Phone numbers, addresses, %", key)}
<h2><span class="n">{nxt()}</span>Phone numbers: say one number at a time.</h2>
<div class="box">(617) 555-0142 = <b>six one seven · five five five · oh one four two</b><br>
Say <b>0</b> as <b>"oh"</b>. Stop a little at each dash. &nbsp;<b>18</b> in a phone number = <b>one eight</b>, not eighteen.</div>
<p class="how"><b>Listen and write.</b> Then ask a partner: <b>What's your phone number?</b> (You can make one up.)</p>
{script}
<div class="grid6" style="grid-template-columns:repeat(3,1fr)">{phones}</div>

<h2><span class="n">{nxt()}</span>Addresses: how do we say it?</h2>
<div class="box">House numbers split like years: <b>1250</b> Main Street = <b>twelve fifty</b> Main Street.<br>
A zero in the middle is <b>"oh"</b>: <b>305</b> = <b>three oh five</b>. &nbsp;<b>2200</b> = <b>twenty-two hundred</b>.</div>
<table class="w">{addr}</table>

<h2><span class="n">{nxt()}</span>Points, percents, and parts</h2>
<div class="box"><b>.</b> = <b>point</b>: 6.25 = six <b>point</b> two five &nbsp;·&nbsp; <b>%</b> = <b>percent</b>: 50% = fifty <b>percent</b><br>
<b>½</b> = a half &nbsp;·&nbsp; <b>¼</b> = a quarter &nbsp;·&nbsp; 3.5 = three point five <b>or</b> three and a half</div>
<p class="how">Write how we say it.</p>
<table class="w">{pts}</table>
{foot(5)}
</div>"""


def side6(key):
    total = sum(c for _, c in BUDGET)
    left = INCOME - total
    year = left * 12
    rows = "".join(f"<tr><td>{n}</td><td style='text-align:right'>${c:,}</td></tr>" for n, c in BUDGET)
    qs = [
        ("How much does Mandy spend every month?", f"${total:,} = {words(total)} dollars"),
        ("How much money is left every month?", f"${INCOME:,} − ${total:,} = ${left:,} = {words(left)} dollars"),
        ("She saves the money that is left. How much does she save in <b>one year</b> (12 months)?",
         f"${left:,} × 12 = ${year:,} = {words(year)} dollars"),
    ]
    qhtml = "".join(f'<div style="margin-bottom:8px">{chr(97 + i)}. {q}<br>Number: {fill(a.split(" = ")[-2] if key else "", key, 110)}'
                    f'<br>Words: {fill(a.split(" = ")[-1], key, 300)}</div>' for i, (q, a) in enumerate(qs))
    grid = "".join('<div class="bc"></div>' for _ in range(9))
    numbers = " · ".join(f"{n:,}" if n != 2026 else "2026" for n in BINGO)
    call = (f'<div class="script"><b>Teacher calls</b> (say the words): '
            f'{", ".join(f"{n:,}" if n != 2026 else "2026 (the year)" for n in BINGO_CALL)}</div>') if key else ""
    return f"""<div class="page">
{header("English Numbers", "· Money + Bingo", key)}
<h2><span class="n">{nxt()}</span>Mandy's monthly budget</h2>
<p class="how">Mandy works at a hotel. She earns <b>${INCOME:,} a month</b>. Write each answer as a number <b>and</b> in words.</p>
<div class="two"><div style="flex:0 0 36%">
<table class="budget"><tr><th colspan="2">Mandy's costs every month</th></tr>{rows}</table>
</div><div>{qhtml}</div></div>
<p class="how"><b>Talk:</b> How can Mandy save more money? <b>She should …</b></p>

<h2><span class="n">{nxt()}</span>Number Bingo</h2>
<p class="how">Choose <b>9</b> numbers from the list. Write one in each box. Listen to your teacher. Cross out the numbers you hear.
<b>3 in a row = BINGO!</b> Then read your row out loud.</p>
<div class="box" style="text-align:center;font-weight:bold;font-size:15px">{numbers}</div>
{call}
<div class="bingo">{grid}</div>
{foot(6)}
</div>"""


def worksheet(key):
    PART[0] = 0
    title = "English Numbers — Answer Key" if key else "English Numbers — Worksheet"
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>{FONT}'
            f'<style>{CSS}</style></head><body>{side1(key)}{side2(key)}{side3(key)}{side4(key)}{side5(key)}{side6(key)}</body></html>')


def self_check():
    assert words(47) == "forty-seven" and words(705) == "seven hundred five"
    assert words(3450000) == "three million four hundred fifty thousand"
    assert words(1500000000000) == "one trillion five hundred billion"
    assert words(1000567) == "one million five hundred sixty-seven"
    assert ordinal(22) == "twenty-second" and ordinal(20) == "twentieth" and ordinal(12) == "twelfth"
    assert ordinal(101) == "one hundred first" and ordinal(103) == "one hundred third"
    assert year_words(1901) == "nineteen oh-one" and year_words(2008) == "two thousand eight"
    assert year_words(1900) == "nineteen hundred" and year_words(2020) == "twenty twenty"
    assert len(TEEN_TY_SAY) == len(TEEN_TY) + 1
    assert sorted(BINGO) == sorted(BINGO_CALL) and len(set(BINGO)) == len(BINGO)
    assert all(s in p for p, s in zip(YEAR_PAIRS, YEAR_SAY))


def to_pdf(html_path, expect):
    pdf = html_path.with_suffix(".pdf")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=6000",
                    f"--print-to-pdf={pdf}", html_path.resolve().as_uri()], check=True, capture_output=True)
    n = re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout).group(1)
    print(f"{pdf.name}: {n} pages{'' if int(n) == expect else f'  <-- expected {expect}'}")


if __name__ == "__main__":
    self_check()
    for name, key in (("numbers-worksheet", False), ("numbers-key", True)):
        out = HERE / f"{name}.html"
        out.write_text(worksheet(key))
        to_pdf(out, 6)
