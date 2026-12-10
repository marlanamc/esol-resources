#!/usr/bin/env python3
"""Build the answer key from price-game-mini-lessons.html.

Fills every blank with the answer (bold italic) and writes
price-game-mini-lessons-key.html + .pdf. Re-run after editing the worksheet:

    python3 build-key.py
"""
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
SRC = HERE / "price-game-mini-lessons.html"
OUT = HERE / "price-game-mini-lessons-key.html"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def a(text):
    return f'<span class="ans">{text}</span>'


def circ(word, real):
    return f'<span class="circ">{word}</span> {a(real.replace("about ", "~"))}'


def slots(words):
    return "".join(f'<div class="slot">{a(w)}</div>' for w in words)


html = SRC.read_text()

# (old, new, count) — count is how many times old must appear.
REPL = [
    ('</style>', '  .ans { font-weight: bold; font-style: italic; }\n'
                 '  .circ { border: 2px solid #000; border-radius: 99px; padding: 0 6px; font-weight: bold; }\n</style>', 1),
    ('<div class="name-row">Name: <span class="fill"></span> Date: <span class="fill date"></span></div>', '', 1),
    ('<h1>The Price Game: Mini Lessons</h1><span class="sub">Follow along. Write on this page.</span>',
     '<h1>The Price Game: Mini Lessons &middot; ANSWER KEY</h1><span class="sub">Teacher copy</span>', 1),
    ('<h1>The Price Game: Mini Lessons</h1><span class="sub">Side 2</span>',
     '<h1>The Price Game: Mini Lessons &middot; ANSWER KEY</h1><span class="sub">Side 2</span>', 1),
    # Lesson 1
    ('eight <span class="ul s"></span> five', f'eight {a("oh")} five', 1),
    ('<td class="big">$14.99</td><td></td>', f'<td class="big">$14.99</td><td>{a("fourteen ninety-nine")}</td>', 1),
    ('<td class="big">$799</td><td></td>',
     f'<td class="big">$799</td><td>{a("seven ninety-nine")} <span style="font-size:11px">or seven hundred ninety-nine dollars</span></td>', 1),
    ('six hundred fifty <span class="ul"></span> dollars', f'six hundred fifty {a("thousand")} dollars', 1),
    ('Say <span class="ul s"></span> numbers', f'Say {a("two")} numbers', 1),
    ('means <span class="ul"></span>.', f'means {a("thousand")}.', 1),
    ('<span class="lab">$75,000 =</span><span class="fill"></span>',
     f'<span class="lab">$75,000 =</span><span class="fill">{a("seventy-five thousand dollars")}</span>', 1),
    ('<td class="lab">Real price</td><td>$</td><td>$</td><td>$</td><td>$</td><td>$</td><td>$</td>',
     '<td class="lab">Real price</td>' + "".join(f"<td>{a(p)}</td>" for p in ["$12.99", "$65", "$249", "$380", "$499.99", "$29,990"]), 1),
    ('<td class="lab">We think&hellip;</td><td>$</td><td>$</td><td>$</td><td>$</td><td>$</td><td>$</td>',
     '<td class="lab">We think&hellip;</td><td colspan="6"><i>Team answers. Closest without going over wins.</i></td>', 1),
    # Lesson 2
    ('cheap<span class="ul s"></span> than', f'cheap{a("er")} than', 1),
    ('&rarr; <span class="ul"></span> expensive than', f'&rarr; {a("more")} expensive than', 1),
    # Lesson 3
    ('<h3>since</h3><div class="slot"></div><div class="slot"></div><div class="slot"></div>',
     '<h3>since</h3>' + slots(["last summer", "January 1st", "I was a child"]), 1),
    ('<h3>for</h3><div class="slot"></div><div class="slot"></div><div class="slot"></div>',
     '<h3>for</h3>' + slots(["ten minutes", "six months", "three days"]), 1),
    ('Make it true for you. Then read it to your group.</h3>',
     f'Make it true for you. Then read it to your group. {a("Answers will vary: since + a start; for + an amount of time.")}</h3>', 1),
    ('<td class="lab">Real year</td><td></td><td></td><td></td>',
     '<td class="lab">Real year</td>' + "".join(f"<td>{a(y)}</td>" for y in ["2019", "2023", "2009"]), 1),
    ('$2.40 <b>&nbsp;since&nbsp;</b></span>', f'$2.40 <b>&nbsp;since&nbsp;</b>{a("2019.")}</span>', 1),
    ('$2.40 <b>&nbsp;for&nbsp;</b></span>', f'$2.40 <b>&nbsp;for&nbsp;</b>{a("seven years.")}</span>', 1),
    # Showcase (example answer: the cheapest way to make everyone happy)
    ('<span class="small">Budget: <b>$150</b>. Make everyone happy!</span>',
     '<span class="small">Answers will vary. Example (everyone is happy):</span>', 1),
    ('<span>3 roast chickens + rice $35.00</span></td><td class="pr">$</td>',
     f'<span class="circ">3 roast chickens + rice $35.00</span></td><td class="pr">{a("$35.00")}</td>', 1),
    ('<span>warm slippers $19.99</span>', '<span class="circ">warm slippers $19.99</span>', 1),
    ('<span>body lotion, a similar smell $16.95</span>', '<span class="circ">body lotion, a similar smell $16.95</span>', 1),
    ('<span>gaming headphones $39.99</span>', '<span class="circ">gaming headphones $39.99</span>', 1),
    ('<span>soccer ball $21.49</span>', '<span class="circ">soccer ball $21.49</span>', 1),
    ('Together they cost $<span class="ul s" style="border:0"></span>', f'Together they cost ${a("133.42")}', 1),
    ('We have $<span class="ul s" style="border:0"></span>', f'We have ${a("16.58")}', 1),
    ('<div class="write-row"><span class="lab">Why?</span><span class="fill">We bought</span><span class="lab">for</span><span class="fill"></span><span class="lab">because</span><span class="fill"></span></div>\n    <div class="write-row"><span class="lab">Why?</span><span class="fill">We bought</span><span class="lab">for</span><span class="fill"></span><span class="lab">because</span><span class="fill"></span></div>',
     f'<div class="write-row"><span class="lab">Why?</span><span class="fill">{a("We bought body lotion for my sister because the perfume is too expensive.")}</span></div>\n    <div class="write-row"><span class="lab">Why?</span><span class="fill">{a("We bought roast chickens for dinner because they are cheaper than the pizzas.")}</span></div>', 1),
]
for old, new, n in REPL:
    found = html.count(old)
    assert found == n, f"expected {n}x, found {found}x: {old[:60]}"
    html = html.replace(old, new)

# "Fix the mistake" answer lines (the fill right after each wrong sentence)
FIXES = [
    ("expensiver than a bicycle.", "A big TV is more expensive than a bicycle."),
    ("since three years.", "I have lived here for three years."),
]
for wrong, right in FIXES:
    pat = re.compile(re.escape(wrong) + r'(</div>\s*<div class="write-row"><span class="fill">)')
    html, k = pat.subn(lambda m: wrong + m.group(1) + a(right), html)
    assert k == 1, wrong

# Round 2: circle the right word, add the real price (game order)
R2 = [("cheaper", "about $3"), ("more expensive", "$8.99"), ("more expensive", "about $17"),
      ("cheaper", "$90"), ("more expensive", "$1,199"), ("more expensive", "$139"),
      ("cheaper", "$24,620"), ("more expensive", "about $650,000")]
choice = '<div class="choice">cheaper / more expensive</div>'
assert html.count(choice) == len(R2)
for word, real in R2:
    html = html.replace(choice, f'<div class="choice">{circ(word, real)}</div>', 1)

# Showcase prices for Mom, sister, nephew, niece (table order)
for price in ["$19.99", "$16.95", "$39.99", "$21.49"]:
    assert '<td class="pr">$</td>' in html
    html = html.replace('<td class="pr">$</td>', f'<td class="pr">{a(price)}</td>', 1)
assert '<td class="pr">$</td>' not in html

assert 'class="ul' not in html, "a blank was left unfilled"
OUT.write_text(html)
pdf = OUT.with_suffix(".pdf")
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=6000",
                f"--print-to-pdf={pdf}", OUT.resolve().as_uri()], check=True, capture_output=True)
pages = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout
print(pdf.name, [l for l in pages.splitlines() if l.startswith("Pages")])
