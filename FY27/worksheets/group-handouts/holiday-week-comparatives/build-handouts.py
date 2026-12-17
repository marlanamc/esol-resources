#!/usr/bin/env python3
"""Holiday-week comparatives + superlatives handouts (the two classes after the party).

Writes, next to this script:
  taste-test-sheet.html/.pdf      Day 1: 1 page, one per student
  sell-it-cards.html/.pdf         Day 2: page 1 = 12 product cards (cut apart),
                                  page 2 = pitch planner, 2 per page (cut in half, one per pair)
  shopping-challenge.html/.pdf    Day 2 plan B: 1 sheet, print double-sided
                                  (side 1 = gift catalog, side 2 = shopping list + sentences)
  loteria.html/.pdf               Extra time: pages 1-5 = 10 boards (2 per page, cut in half),
                                  pages 6-8 = 36 caller cards with comparative riddles, 12 winter/holiday (cut apart)

Needs Google Chrome (for the PDFs) and pdfinfo.
"""
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{ font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif; color: #000; background: #fff; font-size: 16px; line-height: 1.35; }}
  .page {{ width: 8.5in; height: 11in; padding: 0.4in 0.5in; display: flex; flex-direction: column; gap: 10px; overflow: hidden; page-break-after: always; break-after: page; }}
  @media screen {{ body {{ background: #e6e6e6; padding: 24px 0; }} .page {{ background: #fff; margin: 0 auto 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.25); }} }}
  @media print {{ @page {{ size: letter portrait; margin: 0; }} }}
  h1 {{ font-size: 28px; line-height: 1.1; }}
  h2 {{ font-size: 20px; }}
  .title-row {{ display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000; padding-bottom: 5px; }}
  .title-row .sub {{ font-size: 15px; font-style: italic; }}
  .name-row {{ display: flex; gap: 18px; align-items: flex-end; font-size: 17px; font-weight: bold; }}
  .name-row .fill {{ flex: 1; border-bottom: 2px solid #000; height: 24px; }}
  .name-row .fill.date {{ flex: none; width: 1.4in; }}
  .box {{ border: 2px solid #000; padding: 6px 12px 8px; }}
  .box.dash {{ border-style: dashed; }}
  .tag {{ display: inline-block; background: #000; color: #fff; font-size: 13px; font-weight: bold; padding: 1px 8px; margin-right: 6px; vertical-align: 2px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  table {{ width: 100%; border-collapse: collapse; }}
  th, td {{ border: 1.5px solid #000; padding: 3px 8px; text-align: center; vertical-align: middle; }}
  td.lab, th.lab {{ text-align: left; font-weight: bold; }}
  .nums span {{ display: inline-block; width: 26px; height: 26px; line-height: 23px; border: 1.5px solid #000; border-radius: 999px; margin: 0 3px; font-weight: bold; }}
  .write-row {{ display: flex; align-items: flex-end; gap: 8px; height: 34px; font-size: 17px; }}
  .write-row .fill {{ flex: 1; border-bottom: 1.5px solid #000; height: 26px; }}
  .write-row .fill.s {{ flex: none; width: 1.2in; }}
  .write-row .fill.xs {{ flex: none; width: .7in; }}
  .write-row .lab {{ flex: none; font-weight: bold; width: 22px; }}
  .ex {{ font-style: italic; }}
  .words {{ display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; font-size: 16px; }}
  .words b {{ font-weight: bold; }}
  .cut {{ border: 2px dashed #000; }}
{extra}
</style>
</head>
<body>
{body}
</body>
</html>
"""


def write(name, title, body, extra="", expect=1):
    html = HERE / f"{name}.html"
    html.write_text(HEAD.format(title=title, extra=extra, body=body))
    pdf = html.with_suffix(".pdf")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=6000",
                    f"--print-to-pdf={pdf}", html.resolve().as_uri()], check=True, capture_output=True)
    n = re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout).group(1)
    print(f"{pdf.name}: {n} pages{'' if int(n) == expect else f'  <-- expected {expect}'}")


def name_row():
    return '<div class="name-row">Name <span class="fill"></span> Date <span class="fill date"></span></div>'


def line(*parts):
    """parts: text, or '_' (long blank), '_s' (short blank), '_xs' (tiny blank)."""
    out = []
    for p in parts:
        if p.startswith("_"):
            cls = {"_": "", "_s": " s", "_xs": " xs"}[p]
            out.append(f'<span class="fill{cls}"></span>')
        else:
            out.append(f"<span>{p}</span>")
    return '<div class="write-row">' + "".join(out) + "</div>"


# ---------------------------------------------------------------- 1. taste test
WORDS = [
    ("sweet", "sweeter", "the sweetest"),
    ("salty", "saltier", "the saltiest"),
    ("crunchy", "crunchier", "the crunchiest"),
    ("soft", "softer", "the softest"),
    ("good", "better", "the best"),
    ("bad", "worse", "the worst"),
    ("cheap", "cheaper", "the cheapest"),
    ("expensive", "more expensive", "the most expensive"),
]
RATE = ["sweet", "salty", "crunchy", "soft", "I like it!"]
circles = '<span class="nums"><span>1</span><span>2</span><span>3</span></span>'


def taste_round(n):
    rows = "".join(f'<tr><td class="lab">{w}</td>' + f"<td>{circles}</td>" * 3 + "</tr>" for w in RATE)
    return f"""<div class="box">
<h2><span class="tag">ROUND {n}</span>We taste: <span style="display:inline-block;border-bottom:1.5px solid #000;width:2.6in;height:18px"></span></h2>
<p class="small" style="font-size:14px;margin:2px 0 4px">Circle: <b>1</b> = a little &nbsp; <b>2</b> = medium &nbsp; <b>3</b> = very</p>
<table class="rate">
<tr><th class="lab" style="width:1.5in"></th><th>A</th><th>B</th><th>C</th></tr>
{rows}
<tr><td class="lab">My guess: the most expensive</td><td colspan="3" style="font-size:18px;font-weight:bold;letter-spacing:40px">A B C</td></tr>
<tr><td class="lab">Real price</td><td>$ ______</td><td>$ ______</td><td>$ ______</td></tr>
</table>
</div>"""


words_html = "".join(f"<div>{a} → <b>{b}</b> → <b>{c}</b></div>" for a, b, c in WORDS)
taste = f"""<div class="page">
<div class="title-row"><h1>Blind Taste Test</h1><span class="sub">Comparatives and superlatives</span></div>
{name_row()}
<div class="box dash"><div class="words">{words_html}</div></div>
{taste_round(1)}
{taste_round(2)}
<div class="box">
<h2 style="margin-bottom:2px">Talk with your partner. Then write.</h2>
{line("1.", "_s", "is", "_s", "than", "_s", ".")}
<p class="ex" style="font-size:14px;margin-left:22px">Example: B is saltier than A.</p>
{line("2.", "_s", "is the", "_", ".")}
<p class="ex" style="font-size:14px;margin-left:22px">Example: C is the crunchiest.</p>
{line("3.", "The best one is", "_xs", ". The most expensive one is", "_xs", ".")}
{line("4.", "Is the most expensive one the best?", "_")}
</div>
</div>"""
write("taste-test-sheet", "Blind Taste Test", taste, extra="""
  table.rate td, table.rate th { height: 24px; padding: 0 8px; font-size: 15px; }
  table.rate .nums span { width: 23px; height: 23px; line-height: 20px; }
  .page { gap: 7px; padding: 0.35in 0.5in; }
  .write-row { height: 29px; }
""")

# ---------------------------------------------------------------- 2. sell it! cards
PRODUCTS = [  # (emoji, name, what it does, price)
    ("🧤", "Heated Gloves", "Gloves with a small battery. Your hands stay warm.", "$39.99"),
    ("☂️", "Umbrella Hat", "An umbrella you wear on your head. No hands!", "$12.99"),
    ("☕", "Self-Stirring Mug", "Push the button. The mug mixes your coffee.", "$19.99"),
    ("🍕", "Pizza Scissors", "Cut pizza with scissors. Easy and fast.", "$14.99"),
    ("🧥", "Sleeping Bag Coat", "A very long, very warm coat. You can sleep in it.", "$89.00"),
    ("🎒", "Charging Backpack", "A backpack with a battery. It charges your phone.", "$49.99"),
    ("🍌", "Banana Box", "A yellow box for one banana. No more brown bananas!", "$6.99"),
    ("🐶", "Pet Camera", "Watch your dog from work. Give it a treat with your phone.", "$59.00"),
    ("🥿", "Light-Up Slippers", "Slippers with lights. Walk at night and see the floor.", "$24.99"),
    ("❄️", "Ice Scraper Mitten", "A mitten and an ice scraper together. Clean your car fast.", "$9.99"),
    ("🎧", "Music Hat", "A warm winter hat with headphones inside.", "$19.99"),
    ("🪥", "Talking Toothbrush", "It tells kids: brush for 2 minutes!", "$16.99"),
]
cards = "".join(f"""<div class="card cut"><div class="emo">{e}</div><div class="pn">{n}</div>
<div class="pd">{d}</div><div class="pp">Only {p}!</div></div>""" for e, n, d, p in PRODUCTS)

BANK = ["cheaper", "faster", "warmer", "easier", "better", "smaller", "more useful", "more comfortable",
        "more fun", "the best", "the most useful", "the warmest"]
bank = " &nbsp;·&nbsp; ".join(BANK)


def planner():
    return f"""<div class="half cut">
<div class="title-row"><h1 style="font-size:24px">Sell It! &nbsp;Pitch Planner</h1><span class="sub">Names: ______________________</span></div>
<div class="box dash" style="font-size:15px;text-align:center">{bank}</div>
{line("1.", "This is the", "_", ".")}
{line("2.", "It is", "_s", "than", "_", ".")}
{line("3.", "It is", "_s", "than", "_", ".")}
{line("4.", "It is the", "_s", "_", "in the world!")}
{line("5.", "Only $", "_xs", "! Buy it today!")}
<p style="font-size:14px"><b>Example:</b> <i>This is the Snow Shovel 3000. It is faster than a normal shovel. It is lighter than a big shovel.
It is the best shovel in Boston! Only $29.99! Buy it today!</i></p>
</div>"""


sell = f"""<div class="page" style="padding:0.35in 0.4in">
<div class="title-row"><h1>Sell It! &nbsp;Product Cards</h1><span class="sub">Cut apart. One card for each pair.</span></div>
<div class="cards">{cards}</div>
</div>
<div class="page" style="padding:0.35in 0.4in;gap:0.3in">
{planner()}
{planner()}
</div>"""
write("sell-it-cards", "Sell It! Product Cards", sell, expect=2, extra="""
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(4, 1fr); gap: 10px; flex: 1; }
  .card { padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
  .card .emo { font-size: 40px; line-height: 1.1; }
  .card .pn { font-size: 22px; font-weight: bold; line-height: 1.15; }
  .card .pd { font-size: 16px; flex: 1; }
  .card .pp { font-size: 20px; font-weight: bold; }
  .half { flex: 1; padding: 12px 18px; display: flex; flex-direction: column; gap: 6px; }
  .half .write-row { height: 44px; font-size: 18px; }
""")

# ---------------------------------------------------------------- 3. shopping challenge
GIFTS = [
    ("🧣", "Winter scarf", 15), ("🧢", "Winter hat", 12), ("🧤", "Gloves", 9), ("🧦", "Socks (6 pairs)", 7),
    ("🥿", "Slippers", 19), ("☕", "Coffee mug", 8), ("🍫", "Box of chocolates", 10), ("🕯️", "Candle", 11),
    ("🧴", "Hand lotion", 9), ("🌸", "Perfume", 35), ("🎧", "Headphones", 25), ("🔌", "Phone charger", 18),
    ("🧸", "Teddy bear", 14), ("🚗", "Toy car", 6), ("🧩", "Puzzle", 16), ("⚽", "Soccer ball", 20),
    ("🖼️", "Picture frame", 13), ("🎒", "Backpack", 30), ("⌚", "Watch", 45), ("🎁", "Gift card", 25),
]
items = "".join(f'<div class="gift"><span class="emo">{e}</span><span class="gn">{n}</span><span class="gp">${p}</span></div>'
                for e, n, p in GIFTS)
side1 = f"""<div class="page">
<div class="title-row"><h1>Holiday Shopping Challenge</h1><span class="sub">You have <b>$50</b>. Buy gifts for <b>3 people</b>.</span></div>
<div class="gifts">{items}</div>
<div class="box dash" style="font-size:17px">
<b>Rules:</b> &nbsp;1. Pick 3 people in your life. &nbsp;2. Buy one gift for each person. &nbsp;3. Spend <b>$50 or less</b>!
</div>
</div>"""
plan_rows = "".join(f"<tr><td>{i}</td><td></td><td></td><td>$</td></tr>" for i in (1, 2, 3))
side2 = f"""<div class="page">
<div class="title-row"><h1>My Shopping List</h1><span class="sub">Total: $50 or less</span></div>
{name_row()}
<table class="plan">
<tr><th style="width:.4in"></th><th style="width:2.8in">Who? <span style="font-weight:normal">(my mom, my son...)</span></th><th>Gift</th><th style="width:1.1in">Price</th></tr>
{plan_rows}
<tr><td colspan="3" class="lab" style="text-align:right">TOTAL</td><td>$</td></tr>
</table>
<div class="box">
<h2>Write. Then tell the class.</h2>
{line("1.", "I bought", "_", "for my", "_s", ".")}
{line("2.", "The", "_s", "is cheaper than the", "_s", ".")}
{line("3.", "The", "_s", "is more expensive than the", "_s", ".")}
{line("4.", "The most expensive gift was the", "_", ".")}
{line("5.", "The cheapest gift was the", "_", ".")}
{line("6.", "I think the best gift is the", "_s", "because", "_", ".")}
<p class="ex" style="font-size:14px;margin-left:22px">Example: I think the best gift is the slippers because my mom's feet are always cold.</p>
</div>
<div class="box dash">
<h2>Talk with a partner</h2>
<p>• What is <b>the best</b> gift you ever got?</p>
<p>• Which store is <b>the cheapest</b> for gifts? Which store is <b>the most expensive</b>?</p>
<p>• Which is <b>better</b>: a gift or a gift card? Why?</p>
</div>
</div>"""
write("shopping-challenge", "Holiday Shopping Challenge", side1 + side2, expect=2, extra="""
  .gifts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; flex: 1; }
  .gift { border: 2px solid #000; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center; }
  .gift .emo { font-size: 50px; line-height: 1.1; }
  .gift .gn { font-size: 18px; font-weight: bold; line-height: 1.15; }
  .gift .gp { font-size: 24px; font-weight: bold; }
  .box .write-row { height: 46px; }
  table.plan td { height: 52px; font-size: 18px; text-align: left; }
  table.plan th { font-size: 17px; }
  .box p { font-size: 17px; margin: 3px 0; }
""")

# ---------------------------------------------------------------- 4. loteria (extra time)
# Our own consumer-goods version of the game. The caller reads the riddle, players find the picture.
import random

LOT = [  # (emoji, name, riddle: a comparative, then a clue)
    ("📱", "The Phone", "It’s smaller than a computer. It’s the most important thing in your pocket."),
    ("📺", "The TV", "It’s bigger than a computer. Your family watches it on the couch."),
    ("☕", "The Coffee", "It’s hotter than juice. Many people drink it in the morning."),
    ("🍦", "The Ice Cream", "It’s colder than milk. It’s the sweetest dessert in summer."),
    ("🍕", "The Pizza", "It’s bigger than a sandwich. You eat it in triangles."),
    ("🚗", "The Car", "It’s faster than a bike. It’s more expensive than a bike."),
    ("🚲", "The Bike", "It’s slower than a car. It’s cheaper than a car. It has two wheels."),
    ("👟", "The Sneakers", "They’re more comfortable than boots. You wear them on your feet."),
    ("🧥", "The Coat", "It’s warmer than a T-shirt. You need it in January."),
    ("☂️", "The Umbrella", "It’s smaller than a tent. It’s the best thing on a rainy day."),
    ("⌚", "The Watch", "It’s smaller than a clock. You wear it on your arm."),
    ("🎧", "The Headphones", "They’re quieter than a speaker. Only you can hear the music."),
    ("🍫", "The Chocolate", "It’s sweeter than bread. It’s brown."),
    ("🍌", "The Banana", "It’s longer than an apple. It’s the yellowest fruit."),
    ("🧸", "The Teddy Bear", "It’s softer than a toy car. Little kids sleep with it."),
    ("🎒", "The Backpack", "It’s bigger than a purse. Students carry it on their back."),
    ("💡", "The Light Bulb", "It’s brighter than a candle. You turn it on at night."),
    ("🎁", "The Gift", "It’s more fun than a bill! You open it on your birthday."),
    ("🕯️", "The Candle", "It’s smaller than a lamp. It smells nice. Be careful: it’s hot!"),
    ("💍", "The Ring", "It’s more expensive than a watch. You wear it on your finger."),
    ("💻", "The Laptop", "It’s bigger than a phone. It’s lighter than a TV. You use it for work."),
    ("🧦", "The Socks", "They’re thinner than shoes. They always disappear in the washing machine!"),
    ("🧢", "The Cap", "It’s cooler than a winter hat. You wear it in summer."),
    ("🪑", "The Chair", "It’s smaller than a couch. You sit on it at the table."),
    # winter + holidays
    ("⛄", "The Snowman", "He’s colder than a person. He melts when the sun comes out."),
    ("🧣", "The Scarf", "It’s longer than a hat. You wear it around your neck."),
    ("🧤", "The Gloves", "They’re warmer than your pockets. You wear them on your hands."),
    ("🥾", "The Snow Boots", "They’re heavier than sneakers. They’re the best shoes for snow."),
    ("🛷", "The Sled", "It’s faster than walking down a snowy hill. Kids sit on it."),
    ("❄️", "The Snowflake", "It’s smaller than a coin. It falls from the sky in winter."),
    ("🧊", "The Ice", "It’s harder than water. It makes the sidewalk slippery!"),
    ("🔥", "The Fire", "It’s the hottest thing in this game. You sit next to it on a cold night."),
    ("🎄", "The Christmas Tree", "It’s taller than a kid. It’s green and it has lights."),
    ("🍪", "The Cookies", "They’re sweeter than crackers. Some kids leave them for Santa."),
    ("🎅", "Santa", "He’s older than your grandpa! He has the longest white beard."),
    ("🎆", "The Fireworks", "They’re louder than a party. You see them on New Year’s Eve."),
]
rng = random.Random(1217)
boards = []
while len(boards) < 10 or len(set().union(*boards)) < len(LOT):
    if len(boards) == 10:
        boards = []
    b = rng.sample(range(len(LOT)), 16)
    if all(len(set(b) & set(o)) < 12 for o in boards):
        boards.append(b)


def board(n, idx):
    cells = "".join(f'<div class="cell"><span class="no">{i + 1}</span><span class="em">{LOT[i][0]}</span>'
                    f'<span class="cn">{LOT[i][1]}</span></div>' for i in idx)
    return f'<div class="tabla"><div class="th"><b>LOTERÍA!</b><span>Board {n}</span></div><div class="cells">{cells}</div></div>'


pages = "".join(f'<div class="page bpage">{board(i + 1, boards[i])}{board(i + 2, boards[i + 1])}</div>'
                for i in range(0, 10, 2))
callers = "".join(f'<div class="call cut"><div class="ct"><span class="em">{e}</span><span><b>{i}. {n}</b></span></div>'
                  f'<p>“{r}”</p></div>' for i, (e, n, r) in enumerate(LOT, 1))
how = """<div class="box dash" style="font-size:15px"><b>How to play:</b> Cut and shuffle the cards. The caller reads the
<b>riddle</b> first. Players guess, then the caller says the name. Find it? Put a bean on it. Win: a line, 4 corners, or the full
board. Shout <b>“Lotería!”</b> Then the winner is the next caller.</div>"""
# 12 caller cards per page
cl = callers.split('<div class="call cut">')[1:]
cl = ['<div class="call cut">' + c for c in cl]
cpages = (f'<div class="page cpage"><div class="title-row"><h1>Lotería! Caller Cards</h1><span class="sub">Cut apart. Read the riddle first.</span></div>{how}'
          f'<div class="calls">{"".join(cl[:12])}</div></div>'
          + "".join(f'<div class="page cpage"><div class="calls">{"".join(cl[k:k + 12])}</div></div>'
                    for k in range(12, len(cl), 12)))
write("loteria", "Lotería! Boards and Caller Cards", pages + cpages, expect=8, extra="""
  .bpage { gap: 0.3in; padding: 0.3in 0.6in; }
  .tabla { flex: 1; border: 3px solid #000; border-radius: 12px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  .tabla .th { display: flex; justify-content: space-between; align-items: baseline; font-size: 22px; }
  .tabla .th span { font-size: 14px; }
  .cells { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 5px; }
  .cell { border: 1.5px solid #000; border-radius: 6px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
  .cell .no { position: absolute; top: 2px; left: 5px; font-size: 11px; font-weight: bold; }
  .cell .em { font-size: 40px; line-height: 1.05; }
  .cell .cn { font-size: 14px; font-weight: bold; text-align: center; line-height: 1.1; }
  .calls { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(4, 1fr); gap: 8px; }
  .call { padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  .call .ct { display: flex; align-items: center; gap: 8px; font-size: 20px; }
  .call .ct .em { font-size: 34px; }
  .call p { font-size: 20px; line-height: 1.3; }
""")
