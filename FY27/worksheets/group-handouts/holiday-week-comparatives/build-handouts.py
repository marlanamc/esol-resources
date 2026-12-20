#!/usr/bin/env python3
"""Holiday-week comparatives + superlatives handouts (the two classes after the party).

Writes, next to this script:
  best-buy-sheet.html/.pdf        Tue 12/22: 1 page, one per student (coats + phone plans)
  sell-it-cards.html/.pdf         Day 2: page 1 = 12 product cards (cut apart),
                                  page 2 = pitch planner, 2 per page (cut in half, one per pair)
  shopping-challenge.html/.pdf    Thu 12/17: 1 sheet, print double-sided ($300, brand-name gifts, line icons)
                                  (side 1 = gift catalog, side 2 = shopping list + sentences)
  riddle-bingo.html/.pdf               Extra time: pages 1-8 = 16 boards (2 per page, cut in half),
                                  pages 9-11 = 36 riddle cards for students to read (number + riddle, no answer)
  riddle-bingo-teacher-checklist.html/.pdf  1 page: card number -> answer, check boxes for 3 games

Needs Google Chrome (for the PDFs) and pdfinfo.
"""
import json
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


# ---------------------------------------------------------------- 1. best buy
def buy_table(rows, items):
    head = '<tr><th class="lab" style="width:1.6in"></th>' + "".join(f"<th>{v[0] if v[0].startswith('Plan') else f'{k}. {v[0]}'}</th>" for k, v in items.items()) + "</tr>"
    body = "".join(f'<tr><td class="lab">{lab}</td>' + "".join(f"<td>{fn(v)}</td>" for v in items.values()) + "</tr>"
                   for lab, fn in rows)
    return f'<table class="buy">{head}{body}</table>'


def ask(*qs):
    return '<div class="asks">' + "".join(f"<div>{q} <span class=\"ul\"></span></div>" for q in qs) + "</div>"


coats = buy_table([("Price", lambda v: f"${v[1]}"), ("Warm", lambda v: f"{v[2]} out of 5"),
                   ("Weight", lambda v: f"{v[3]} lb"), ("Customers", lambda v: f"{v[4]} ★")], COATS)
plans = buy_table([("Price", lambda v: f"${v[1]} / month"), ("Data", lambda v: v[2]),
                   ("International calls", lambda v: v[3]), ("Customers", lambda v: f"{v[4]} ★")], PLANS)
# "cheap" is the worked example; "_" = students write it. Each pattern keeps one form as a hint.
WORDS = [("cheap", "cheaper", "the cheapest"), ("expensive", "more expensive", "_"),
         ("warm", "_", "_"), ("heavy", "_", "the heaviest"),
         ("light", "lighter", "_"), ("good", "_", "_")]


def wform(w):
    return "<td></td>" if w == "_" else f"<td><b>{w}</b></td>"


words_html = ('<table class="wt"><tr><th>1 thing</th><th>2 things</th><th>3 or more</th></tr>'
              + "".join(f"<tr><td>{a}</td>{wform(b)}{wform(c)}</tr>" for a, b, c in WORDS) + "</table>")
buy = f"""<div class="page">
<div class="title-row"><h1>Best Buy</h1><span class="sub">Compare. Choose. Say why.</span></div>
{name_row()}
<div class="box dash"><p style="font-size:14px;margin-bottom:3px"><b>Fill in the missing words.</b></p>{words_html}</div>
<div class="box">
<h2><span class="tag">ROUND 1</span>Winter coats</h2>
{coats}
{ask("Which coat is the cheapest?", "Which coat is the warmest?", "Which coat is the lightest?", "Which coat has the best stars?")}
</div>
<div class="box">
<h2><span class="tag">ROUND 2</span>Phone plans</h2>
{plans}
{ask("Which plan is the cheapest?", "Which plan has the most data?", "Which plan is the best for calling family?", "Which plan is the most expensive?")}
</div>
<div class="box">
<h2 style="margin-bottom:2px">What do you buy? Why?</h2>
{line("1.", "I want coat", "_xs", "because it’s", "_", ".")}
<p class="ex" style="font-size:14px;margin-left:22px">Example: I want coat C because it’s cheaper than coat B.</p>
{line("2.", "Plan", "_xs", "is more expensive than plan", "_xs", ", but", "_", ".")}
<p class="ex" style="font-size:14px;margin-left:22px">Example: Plan B is more expensive than plan A, but it has more data.</p>
{line("3.", "Plan", "_xs", "is the best for me because", "_", ".")}
</div>
</div>"""
write("best-buy-sheet", "Best Buy", buy, extra="""
  table.buy td, table.buy th { height: 27px; padding: 1px 8px; font-size: 16px; }
  table.buy th { font-size: 15px; }
  table.wt { table-layout: fixed; }
  table.wt td, table.wt th { height: 23px; padding: 0 8px; font-size: 15px; text-align: left; }
  table.wt th { font-size: 13px; }
  .asks { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 18px; margin-top: 6px; font-size: 15px; }
  .asks div { display: flex; align-items: flex-end; gap: 6px; }
  .asks .ul { flex: 1; border-bottom: 1.5px solid #000; height: 20px; }
  .page { gap: 8px; }
  .write-row { height: 32px; }
""")

# ---------------------------------------------------------------- 2. sell it! cards
PRODUCTS = [  # (emoji, name, what it does, price)
    ("🧤", "Heated Gloves", "Gloves with a small battery. Your hands stay warm.", "$39.99"),
    ("☂️", "Umbrella Hat", "An umbrella you wear on your head. No hands!", "$12.99"),
    ("☕", "Self-Stirring Mug", "Push the button. The mug mixes your coffee.", "$19.99"),
    ("🍕", "Pizza Scissors", "Cut pizza with scissors. Easy and fast.", "$14.99"),
    ("🧥", "Sleeping Bag Coat", "A very long, very warm coat. You can sleep in it.", "$189.00"),
    ("🎒", "Charging Backpack", "A backpack with a battery. It charges your phone.", "$149.99"),
    ("🍌", "Banana Box", "A yellow box for one banana. No more brown bananas!", "$6.99"),
    ("🐶", "Pet Camera", "Watch your dog from work. Give it a treat with your phone.", "$259.00"),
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
It is the best shovel in Boston! Only $129.99! Buy it today!</i></p>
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
# Line icons from the app's own lucide-react package (ISC licence), drawn as inline SVG.
LUCIDE = HERE.parents[3] / "node_modules/lucide-react/dist/esm/icons"


def icon(name, size=40):
    src = (LUCIDE / f"{name}.js").read_text()
    node = json.loads(re.sub(r"(\w+):", r'"\1":', src.split("const __iconNode = ")[1].split(";\n")[0]))
    inner = "".join("<" + tag + "".join(f' {k}="{v}"' for k, v in attrs.items() if k != "key") + "/>" for tag, attrs in node)
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{inner}</svg>')


BUDGET = 300
GIFTS = [  # (lucide icon, brand, gift, price). Prices are close to real store prices, not exact.
    ("palette", "Lancôme", "Makeup gift set", 85), ("spray-can", "Chanel", "Perfume", 150),
    ("handbag", "Michael Kors", "Handbag", 198), ("gem", "Pandora", "Bracelet", 75),
    ("headphones", "Apple", "AirPods", 129), ("watch", "Apple", "Apple Watch SE", 249),
    ("footprints", "Nike", "Air Force 1 sneakers", 115), ("shirt", "The North Face", "Fleece jacket", 99),
    ("glasses", "Ray-Ban", "Sunglasses", 170), ("droplets", "Bath &amp; Body Works", "Lotion gift set", 35),
    ("flame", "Yankee Candle", "Large candle", 32), ("coffee", "Keurig", "Coffee maker", 89),
    ("cooking-pot", "Ninja", "Air fryer", 99), ("speaker", "JBL", "Bluetooth speaker", 99),
    ("tablet", "Samsung", "Galaxy tablet", 159), ("gamepad-2", "Nintendo", "Switch game", 60),
    ("puzzle", "LEGO", "Building set", 50), ("bike", "Schwinn", "Kids’ bike", 130),
    ("ticket", "AMC", "Movie tickets for 2", 40), ("gift", "Amazon", "Gift card", 50),
]
items = "".join(f'<div class="gift"><span class="ic">{icon(ic)}</span><span class="br">{br}</span>'
                f'<span class="gn">{n}</span><span class="gp">${p}</span></div>' for ic, br, n, p in GIFTS)
side1 = f"""<div class="page">
<div class="title-row"><h1>Holiday Shopping Challenge</h1><span class="sub">You have <b>${BUDGET}</b>. Buy gifts for <b>3 people</b>.</span></div>
<div class="gifts">{items}</div>
<div class="box dash" style="font-size:17px">
<b>Rules:</b> &nbsp;1. Pick 3 people in your life. &nbsp;2. Buy one gift for each person. &nbsp;3. Spend <b>${BUDGET} or less</b>!
<span style="font-size:13px;font-style:italic;float:right;margin-top:3px">Prices are close, not exact.</span>
</div>
</div>"""
plan_rows = "".join(f"<tr><td>{i}</td><td></td><td></td><td>$</td></tr>" for i in (1, 2, 3))
side2 = f"""<div class="page">
<div class="title-row"><h1>My Shopping List</h1><span class="sub">Total: ${BUDGET} or less</span></div>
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
<p class="ex" style="font-size:14px;margin-left:22px">Example: I think the best gift is the air fryer because my mom cooks every day.</p>
</div>
<div class="box dash">
<h2>Talk with a partner</h2>
<p>• What is <b>the best</b> gift you ever got?</p>
<p>• Which store is <b>the cheapest</b> for gifts? Which store is <b>the most expensive</b>?</p>
<p>• Which is <b>better</b>: a gift or a gift card? Why?</p>
<p>• Is a brand name <b>better than</b> a store brand? Is it worth more money?</p>
</div>
</div>"""
write("shopping-challenge", "Holiday Shopping Challenge", side1 + side2, expect=2, extra="""
  .gifts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; flex: 1; }
  .gift { border: 1.5px solid #000; border-radius: 8px; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-align: center; }
  .gift .ic { display: flex; align-items: center; justify-content: center; width: 62px; height: 62px; border-radius: 999px; background: #f1efe9; margin-bottom: 3px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .gift .br { font-size: 12px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; }
  .gift .gn { font-size: 16px; line-height: 1.15; }
  .gift .gp { font-size: 24px; font-weight: bold; margin-top: 2px; }
  .box .write-row { height: 44px; }
  table.plan td { height: 50px; font-size: 18px; text-align: left; }
  table.plan th { font-size: 17px; }
  .box p { font-size: 17px; margin: 3px 0; }
""")

# ---------------------------------------------------------------- 4. riddle bingo (extra time)
# Our own consumer-goods version of the game. The caller reads the riddle, players find the picture.
import random

LOT = [  # (emoji, name, riddle: a comparative, then a clue)
    ("📱", "The Phone", "It’s thinner than a book, but it knows more than a teacher. Most people check it more often than the clock."),
    ("📺", "The TV", "It’s heavier than a laptop, and it often hangs on the wall. Families argue about who controls it."),
    ("☕", "The Coffee", "It’s darker than tea and more bitter than juice. For many people, it’s the most important drink of the morning."),
    ("🍦", "The Ice Cream", "It’s colder than a milkshake, and it melts faster than chocolate. Kids think it’s the best dessert in July."),
    ("🍕", "The Pizza", "It’s rounder than a sandwich, but you eat it in triangles. It’s one of the most popular things to order on a Friday night."),
    ("🚗", "The Car", "It’s more expensive than a bike and faster than the bus. In Boston, finding a place to park it is the hardest part!"),
    ("🚲", "The Bike", "It’s cheaper than a car and healthier than the bus. It’s slower than a motorcycle, but it doesn’t need gas."),
    ("👟", "The Sneakers", "They’re lighter than boots and more comfortable than dress shoes. Runners always want the best ones."),
    ("🧥", "The Coat", "It’s longer than a jacket and thicker than a sweater. In January, it’s the most important thing in your closet."),
    ("☂️", "The Umbrella", "It’s bigger when it’s open and thinner than a stick when it’s closed. On a windy day, it’s the most useless thing you have!"),
    ("⌚", "The Watch", "It’s smaller than a clock, but it does the same job. Some people think a phone is more useful."),
    ("🎧", "The Headphones", "They’re quieter than a speaker. They’re the best gift for someone with a long bus ride."),
    ("🍫", "The Chocolate", "It’s sweeter than bread, and it melts faster in your pocket than in the fridge. Some people say the dark kind is healthier."),
    ("🍌", "The Banana", "It’s longer than an apple and softer than an orange. It’s the easiest fruit to open: no knife!"),
    ("🧸", "The Teddy Bear", "It’s softer than a pillow and smaller than a child. At night, it’s a little kid’s best friend."),
    ("🎒", "The Backpack", "It’s bigger than a purse and easier to carry than a suitcase. Students put their heaviest books in it."),
    ("💡", "The Light Bulb", "It’s smaller than a lamp, but the lamp needs it. LED ones are more expensive, but they last longer."),
    ("🎁", "The Gift", "It’s more fun than a bill! Sometimes the paper on the outside is prettier than the thing inside."),
    ("🕯️", "The Candle", "It’s older than electricity. It smells better than a light bulb, but it’s more dangerous."),
    ("💍", "The Ring", "It’s smaller than a coin, but it can cost more than a month of rent. Sometimes a person gets down on one knee to give it."),
    ("💻", "The Laptop", "It’s lighter than a desktop computer, but heavier than a tablet. You can do your homework on it anywhere."),
    ("🧦", "The Socks", "They’re thinner than shoes, and they come in pairs. The washing machine eats more of them than anything else!"),
    ("🧢", "The Cap", "It’s lighter than a winter hat, and it keeps the sun out of your eyes. Baseball players wear the most famous ones."),
    ("🪑", "The Chair", "It’s smaller than a couch and harder than a bed. A kitchen table usually needs four of them."),
    # winter + holidays
    ("⛄", "The Snowman", "He’s whiter than a cloud and colder than a person. He gets smaller when the weather gets warmer."),
    ("🧣", "The Scarf", "It’s longer than a hat and softer than a coat. When the wind is the strongest, you wrap it around yourself twice."),
    ("🧤", "The Gloves", "They’re warmer than your pockets, and they have five fingers. People lose them more often than their hats."),
    ("🥾", "The Snow Boots", "They’re heavier and taller than sneakers. After a big storm, they’re the best thing to wear on the sidewalk."),
    ("🛷", "The Sled", "It has no engine, but it’s faster than running, if you go down a hill. It’s the most fun thing for kids after a storm."),
    ("❄️", "The Snowflake", "It’s smaller than a coin and lighter than a feather. People say no two are the same."),
    ("🧊", "The Ice", "It’s harder than water, but it’s still water. On the sidewalk, it’s more dangerous than snow."),
    ("🔥", "The Fire", "It’s brighter than a candle and hotter than a heater. On a cold night, everyone sits closer to it."),
    ("🎄", "The Christmas Tree", "It’s taller than a kid, and it smells better than a candle. In January, you see the most of them on the sidewalk, waiting for the trash."),
    ("🍪", "The Cookies", "They’re crunchier than cake and smaller than a pie. On December 24, some kids leave them out with a glass of milk."),
    ("🎅", "Santa", "He’s busier on December 24 than any mail carrier. He comes in through the chimney, not the door."),
    ("🎆", "The Fireworks", "They’re louder than a party and brighter than the stars. You see the most of them at midnight on December 31."),
]
NBOARDS = 16
rng = random.Random(1217)
boards = []
while len(boards) < NBOARDS or len(set().union(*boards)) < len(LOT):
    if len(boards) == NBOARDS:
        boards = []
    b = rng.sample(range(len(LOT)), 16)
    if all(len(set(b) & set(o)) < 12 for o in boards):
        boards.append(b)


def board(n, idx):
    cells = "".join(f'<div class="cell"><span class="em">{LOT[i][0]}</span>'
                    f'<span class="cn">{LOT[i][1]}</span></div>' for i in idx)
    return f'<div class="tabla"><div class="th"><b>RIDDLE BINGO</b><span>Board {n}</span></div><div class="cells">{cells}</div></div>'


pages = "".join(f'<div class="page bpage">{board(i + 1, boards[i])}{board(i + 2, boards[i + 1])}</div>'
                for i in range(0, NBOARDS, 2))
# Riddle cards: number + riddle only, so a student can read them without giving away the answer.
cl = [f'<div class="call cut"><span class="cno">Card {i}</span><p>“{r}”</p></div>' for i, (e, n, r) in enumerate(LOT, 1)]
how = """<div class="box dash" style="font-size:15px"><b>How to play:</b> Cut and shuffle the cards. A student reads each
riddle slowly, one sentence at a time. Players guess the answer out loud. The teacher says the answer and checks it off.
Find it on your board? Put a bean on it. Win: a line, 4 corners, or the full board. Shout <b>“Bingo!”</b>
Then the winner is the next reader.</div>"""
cpages = (f'<div class="page cpage"><div class="title-row"><h1>Riddle Bingo: Riddle Cards</h1><span class="sub">Cut apart. Students read these.</span></div>{how}'
          f'<div class="calls">{"".join(cl[:12])}</div></div>'
          + "".join(f'<div class="page cpage"><div class="calls">{"".join(cl[k:k + 12])}</div></div>'
                    for k in range(12, len(cl), 12)))
write("riddle-bingo", "Riddle Bingo: Boards and Riddle Cards", pages + cpages, expect=11, extra="""
  .bpage { gap: 0.3in; padding: 0.3in 0.6in; }
  .tabla { flex: 1; border: 3px solid #000; border-radius: 12px; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  .tabla .th { display: flex; justify-content: space-between; align-items: baseline; font-size: 22px; }
  .tabla .th span { font-size: 14px; }
  .cells { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 5px; }
  .cell { border: 1.5px solid #000; border-radius: 6px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
  .cell .em { font-size: 40px; line-height: 1.05; }
  .cell .cn { font-size: 14px; font-weight: bold; text-align: center; line-height: 1.1; }
  .calls { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(4, 1fr); gap: 8px; }
  .call { padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
  .call .cno { align-self: flex-start; font-size: 14px; font-weight: bold; border: 1.5px solid #000; border-radius: 999px; padding: 0 8px; }
  .call p { font-size: 19px; line-height: 1.28; }
  .cpage .calls { min-height: 0; }
""")

# ---------------------------------------------------------------- 5. riddle bingo teacher checklist
half = (len(LOT) + 1) // 2
box = '<td class="g"></td>' * 3


def ck_rows(start, stop):
    return "".join(f'<tr><td class="n">{i + 1}</td><td class="e">{LOT[i][0]}</td><td class="nm">{LOT[i][1]}</td>{box}</tr>'
                   for i in range(start, stop))


head = '<tr><th>#</th><th></th><th class="nm">Answer</th><th>Game 1</th><th>Game 2</th><th>Game 3</th></tr>'
check = f"""<div class="page">
<div class="title-row"><h1>Riddle Bingo: Teacher Checklist</h1><span class="sub">Riddle card number = the number here.</span></div>
<p style="font-size:15px">A student reads a card. The class guesses. You say the answer and check the box.
Someone shouts “Bingo!”? Check their beans against your checks.</p>
<div class="cks"><table class="ck">{head}{ck_rows(0, half)}</table><table class="ck">{head}{ck_rows(half, len(LOT))}</table></div>
</div>"""
write("riddle-bingo-teacher-checklist", "Riddle Bingo: Teacher Checklist", check, extra="""
  .cks { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; flex: 1; align-items: start; }
  table.ck td, table.ck th { padding: 2px 5px; font-size: 13px; }
  table.ck td { height: 0.47in; }
  table.ck td.n { font-weight: bold; width: 0.32in; }
  table.ck td.e { font-size: 24px; width: 0.45in; }
  table.ck .nm { text-align: left; font-weight: bold; font-size: 15px; }
  table.ck td.g { width: 0.5in; }
""")

# ---------------------------------------------------------------- 6. class notes, Thu 12/17 (follow the slides)
# Same order and words as the deck's Day 1 slides: rules -> This or That (tot-1..8) -> tot-best.
NOTE_FORMS = ["cheap", "big", "easy", "expensive", "good", "bad"]
NOTE_PAIRS = [("Dunkin’", "Starbucks"), ("iPhone", "Samsung"), ("Market Basket", "Stop &amp; Shop"),
              ("McDonald’s", "Burger King"), ("Nike", "Adidas"), ("Coke", "Pepsi"),
              ("Shop online", "Shop in a store"), ("The T", "A car")]
NOTE_BEST = [("the best pizza", "in Boston"), ("the cheapest supermarket", "near you"),
             ("the best place for coffee", "in your neighborhood"), ("the most expensive thing", "in your home")]
NOTE_AB = [("$350.25", "three fifty and twenty-five", "three hundred fifty dollars and twenty-five cents"),
           ("$2,400", "two thousand four hundred dollars", "two thousand and four dollars"),
           ("$1,075.50", "one thousand seven hundred five and fifty", "one thousand seventy-five dollars and fifty cents"),
           ("$12,600", "twelve thousand six hundred dollars", "twelve thousand six dollars")]
ab_rows = "".join(f'<div class="abr"><b>{pr}</b><span><b>A</b> {a}</span><span><b>B</b> {b}</span></div>' for pr, a, b in NOTE_AB)
dict_rows = "".join(f'<div><b>{i}.</b> $ <span class="ul"></span></div>' for i in range(1, 5))
forms_rows = "".join(f"<tr><td><b>{w}</b></td><td></td><td></td></tr>" for w in NOTE_FORMS)
pair_rows = "".join(f'<div class="pr"><b>{i}.</b> <span class="ck"></span> {a} <i>or</i> <span class="ck"></span> {b}</div>'
                    for i, (a, b) in enumerate(NOTE_PAIRS, 1))
best_rows = "".join(f'<div class="bq"><b>{i}.</b> What’s <b>{a}</b> {b}?</div>'
                    f'{line("", "I think", "_", "is", "_", ".")}' for i, (a, b) in enumerate(NOTE_BEST, 1))
notes = f"""<div class="page">
<div class="title-row"><h1>Class Notes: Thursday, Dec. 17</h1><span class="sub">Follow along with the slides.</span></div>
{name_row()}
<div class="box">
<h2><span class="tag">1</span>Compare 2 things. Compare 3 or more.</h2>
<table class="nf"><tr><th>1 thing</th><th>2 things</th><th>3 or more</th></tr>{forms_rows}</table>
<p class="rules">Short word: add <b>-er</b> / <b>the -est</b> &nbsp;·&nbsp; big → bi<b>gg</b>er &nbsp;·&nbsp; eas<b>y</b> → eas<b>i</b>er
&nbsp;·&nbsp; Long word: <b>more</b> / <b>the most</b> &nbsp;·&nbsp; good, bad: <b>different!</b></p>
</div>
<div class="box">
<h2><span class="tag">2</span>This or That? Check your pick.</h2>
<div class="pairs">{pair_rows}</div>
<p style="font-size:15px;margin-top:4px">Write 2 of your answers.</p>
{line("", "I like", "_s", "because it’s", "_s", "than", "_s", ".")}
{line("", "I like", "_s", "because it’s", "_s", "than", "_s", ".")}
</div>
<div class="box">
<h2><span class="tag">3</span>What’s the best?</h2>
{best_rows}
</div>
</div>
<div class="page">
<div class="title-row"><h1>Class Notes: Numbers</h1><span class="sub">Follow along with the slides.</span></div>
<div class="box">
<h2><span class="tag">4</span>Read a price in order: left → right</h2>
<p class="bigp">$3,425.99</p>
<table class="chunks"><tr><th>3,</th><th>425</th><th>.</th><th>99</th></tr><tr><td></td><td></td><td></td><td></td></tr></table>
<p class="rules"><b>3 numbers before the point? Always say “hundred.”</b> &nbsp;No “hundred” = a different number: <b>three</b> = $3, <b>three hundred</b> = $300</p>
</div>
<div class="box">
<h2><span class="tag">5</span>A or B? Circle the right one.</h2>
{ab_rows}
</div>
<div class="box">
<h2><span class="tag">6</span>Price dictation</h2>
<p style="font-size:15px">Listen to your partner. Write the price you hear. Then check!</p>
<div class="dict">{dict_rows}</div>
</div>
<div class="box">
<h2><span class="tag">7</span>Write it in words</h2>
{line("", "<b>$899.99</b>", "_", "")}
{line("", "<b>$1,250.40</b>", "_", "")}
</div>
<div class="box dash" style="font-size:15px">
<b>Remember:</b> Only 2 more classes before winter break: tonight and <b>Tuesday, Dec. 22</b>.
Week 14 Quiz opens tonight at 6 p.m. in My ESOL App. Due Tuesday, Dec. 22.
</div>
</div>"""
write("class-notes-1217", "Class Notes: Thursday, Dec. 17", notes, extra="""
  .page { gap: 8px; }
  table.nf { table-layout: fixed; }
  table.nf td, table.nf th { height: 26px; padding: 0 8px; text-align: left; font-size: 16px; }
  table.nf th { font-size: 13px; }
  .rules { font-size: 14px; margin-top: 5px; }
  .pairs { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 18px; font-size: 16px; }
  .ck { display: inline-block; width: 14px; height: 14px; border: 1.5px solid #000; vertical-align: -2px; margin: 0 2px; }
  .bq { font-size: 16px; margin-top: 4px; }
  .box .write-row { height: 30px; }
  .write-row .lab:empty { width: 0; }
  .box .write-row.tall { height: 40px; }
  .bigp { font-size: 30px; font-weight: bold; margin: 2px 0 4px; }
  table.chunks { table-layout: fixed; }
  table.chunks th { font-size: 22px; height: 30px; }
  table.chunks td { height: 40px; }
  .abr { display: grid; grid-template-columns: 1.1in 1fr; gap: 0 10px; font-size: 15px; margin-top: 5px; }
  .abr > b { grid-row: span 2; font-size: 18px; align-self: center; }
  .dict { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 30px; font-size: 18px; margin-top: 6px; }
  .dict div { display: flex; align-items: flex-end; gap: 6px; }
  .dict .ul { flex: 1; border-bottom: 1.5px solid #000; height: 24px; }
""", expect=2)
