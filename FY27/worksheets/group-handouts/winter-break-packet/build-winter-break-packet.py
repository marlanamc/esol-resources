#!/usr/bin/env python3
"""Winter break packet: 10 short activities, Wed Dec 23, 2026 to Fri Jan 1, 2027.

Hand it out Tuesday Dec 22 (last class). Bring it back Tuesday Jan 5 for a goody bag from Athens, Georgia.
Same look as the Thanksgiving packet (Mandy + Kevin models, Teacher box), but shorter and mixed:
writing, grammar, numbers, a speaking interview, a short reading, one QR video and one QR app game.
Each activity matches its date (Dec 24 = holidays here and there, Dec 31 = New Year video).

    python3 build-winter-break-packet.py
Writes winter-break-packet.html/.pdf (8 pages: print double-sided = 4 sheets).
Needs Google Chrome + pdfinfo. QR codes need `segno` the first time (pip install segno);
after that the SVGs in qr/ are reused.
"""
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
QR_DIR = HERE / "qr"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONT = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
        '<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">')
RETURN_DATE = "Tuesday, January 5"
PAGES = 8
APP_GAME_URL = "https://myesolclass.com/activity/number-tower"

# Filled from verified videos (oEmbed-checked). Each: url, title, channel, length, intro, questions [(q, answer)], talk.
VIDEOS = {
    "dec31": {
        "url": "https://www.youtube.com/watch?v=3G2hq2Yg71E",  # CBC News, 3:55
        "title": "New Year Around the World", "short": "New Year Around the World", "length": "4-minute",
        "intro": "Happy New Year's Eve! Two TV hosts talk about fun New Year traditions in other countries. "
                 "They talk fast, so watch 2 times.",
        "questions": [("In Spain, how many grapes do people eat at midnight? Why?", "12, one for each month"),
                      ("In Ecuador, what do people do with an empty suitcase? Why?", "walk it around the block, to travel in the new year"),
                      ("In Denmark, what do people break on their friends' front steps?", "dishes / plates")],
        "talk": "What do people do on New Year's Eve in your country? What will you do tonight?",
    },
}
# Dec 25: a short original reading (Mandy, from the writing models). Comparatives + V2, matching class.
READING = {
    "title": "Mandy’s First Snow",
    "intro": "Merry Christmas! Read about Mandy’s first winter in Boston.",
    "story": [
        "Mandy came to Boston in the fall of 2019. Her first winter was a big surprise. One morning in December, "
        "she opened the curtains, and everything was white! The snow was softer than sand and colder than anything "
        "she knew. She ran outside in her sneakers. In two minutes, her feet were wet and cold.",
        "Her neighbor, Mrs. Rivera, laughed and waved. “Come inside!” she said. She gave Mandy a cup of hot chocolate "
        "and an old pair of snow boots. “Boston winters are long,” she said, “but they are easier with good boots "
        "and good friends.”",
        "Now Mandy has warmer boots, a bigger coat, and three kids who love the snow. Every Christmas, she makes "
        "hot chocolate for her neighbors. “It’s the best part of winter,” she says.",
    ],
    "questions": [("What did Mandy see when she opened the curtains?", "snow / everything was white"),
                  ("What did Mrs. Rivera give Mandy?", "hot chocolate and old snow boots"),
                  ("Find 3 V2 verbs in the story. Write them.", "came, opened, ran, laughed, waved, said, gave")],
    "talk": "What is the best part of winter for you? What is the hardest part?",
}
PEACH_URL = "https://www.youtube.com/watch?v=zXG_XAGyCA4"  # GeorgiaPeachCouncil, 2:16

# ---------------------------------------------------------------- shared bits
VERBS = [("eat", "ate", "eaten"), ("make", "made", "made"), ("buy", "bought", "bought"),
         ("go", "went", "gone"), ("see", "saw", "seen"), ("give", "gave", "given"),
         ("have", "had", "had"), ("know", "knew", "known"), ("live", "lived", "lived"),
         ("work", "worked", "worked"), ("celebrate", "celebrated", "celebrated"), ("watch", "watched", "watched")]
WORD_BANK = [
    ("Holidays", "Christmas Eve · Christmas Day · New Year's Eve · New Year's Day · a holiday from my country"),
    ("Winter", "snow · ice · a snowstorm · boots · gloves · a scarf · hot chocolate · soup · the heat is on"),
    ("Things to do", "rest · sleep late · visit · cook · bake · shop the sales · watch movies · make a video call"),
    ("Feelings", "relaxed · busy · tired · happy · excited · homesick · lonely · thankful · hopeful"),
]


def md(text):
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)


def qr_svg(name, url):
    """A QR as inline SVG with a viewBox, so CSS scales it (no clipping), and a 4-module quiet zone."""
    path, saved = QR_DIR / f"{name}.svg", QR_DIR / f"{name}.url"
    if not path.exists() or not saved.exists() or saved.read_text().strip() != url:
        import segno  # only needed when a QR is new or its URL changed
        QR_DIR.mkdir(exist_ok=True)
        segno.make(url, error="m").save(str(path), scale=1, border=4, xmldecl=False, svgns=True, nl=False)
        saved.write_text(url)
    svg = path.read_text()
    w = re.search(r'width="(\d+)"', svg).group(1)
    svg = re.sub(r'<svg [^>]*?width="\d+" height="\d+"',
                 f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {w}" class="qrsvg" shape-rendering="crispEdges"',
                 svg, count=1)
    return re.sub(r'class="segno"', "", svg, count=1)


def chips(parts, hot=()):
    out = []
    for p in parts:
        cls = "chip v" if re.match(r"^V\d", p) else ("chip hot" if p in hot else "chip")
        out.append(f'<span class="{cls}">{p}</span>')
    return '<span class="plus">+</span>'.join(out)


def rules_html(rules, hot=()):
    return '<div class="rules">' + "".join(
        f'<div class="rule"><span class="lbl">{lbl}</span><span class="f">{chips(parts, hot)}</span>'
        f'<span class="ex">{ex}</span></div>' for lbl, parts, ex in rules) + "</div>"


def models_html(models):
    return '<div class="models">' + "".join(
        f'<div class="model"><div class="who">{who}</div><div class="ctx">{ctx}</div><p>{md(txt)}</p></div>'
        for who, ctx, txt in models) + "</div>"


def checkrow(items, teacher=True):
    c = "".join(f'<span><span class="cb"></span>{x}</span>' for x in items)
    t = '<div class="tnote"><b>Teacher:</b></div>' if teacher else ""
    return f'<div class="bottom"><div class="check"><span class="h">Check:</span>{c}</div>{t}</div>'


def head(n, day, date, title, tag, kind):
    return f"""<div class="top">
    <div class="daybadge"><span class="d">Day</span><span class="n">{n}</span></div>
    <div class="toptxt"><span class="when">{day}, {date}</span><h1>{title}</h1></div>
    <div class="gram"><span class="kind">{kind}</span><b>{tag}</b></div>
  </div>"""


def footer(n):
    return (f'<div class="foot"><span>ESOL 3 · Winter Break Packet</span>'
            f'<span>Page {n} of {PAGES} · Bring it back {RETURN_DATE} for your goody bag!</span></div>')


def lines(n, cls="write"):
    return f'<div class="{cls}" style="height:calc({n} * (0.36in + 1px))"></div>'


def page(inner, n, cls=""):
    spacer = "" if 'class="act full' in inner else '<div style="flex:1"></div>'
    return f'<section class="page {cls}">{inner}{spacer}{footer(n)}</section>'


# ---------------------------------------------------------------- activities
def day1():  # Wed Dec 23: break plans (will, won't, if)
    return f"""<div class="act full">
  {head(1, "Wednesday", "Dec 23", "My Break Plans", "Will · Won't · If", "✍️ Writing")}
  {rules_html([
      ("a plan", ["will", "V1"], "I will sleep late on Friday."),
      ("not a plan", ["won't", "V1"], "I won't go to work."),
      ("maybe", ["If", "V1 / V1-s", ", … will", "V1"], "If it snows, we will stay home."),
  ], hot=("will", "won't", "If"))}
  <h2>Read the models. Two people, two different answers.</h2>
  {models_html([
      ("Mandy", "Ten days off with her family",
       "My break starts today! Tomorrow I **will cook** a big dinner for my family. "
       "On Friday, I **will sleep** late. I **won't go** back to work until January 4th. "
       "**If** it **snows**, my kids **will build** a snowman. **If** I **have** time, I **will finish** this packet!"),
      ("Kevin", "Works most days. No trip this year.",
       "I **won't have** a long break. I **will work** at the food pantry most days. "
       "On my days off, I **will watch** movies and rest. On December 31st, I **will call** my family back home. "
       "**If** I **save** money, I **will buy** new boots."),
  ])}
  <div class="task">Write about <b>YOUR</b> break. What <b>will</b> you do? What <b>won't</b> you do? <b>You make up the "if" part!</b></div>
  <div class="taskbody">
    <div class="cue">Working a lot? Write about your work days and your days off.</div>
    <div class="ideas"><b>Ideas:</b> rest · sleep late · cook · visit friends · work · clean · shop · watch movies · call my family · study English</div>
    <div class="starters"><span>This week, I will ___.</span><span>I won't ___.</span><span>On December 31st, I will ___.</span><span>If ___, I will ___.</span></div>
    <div class="write"></div>
  </div>
  {checkrow(["will + <b>V1</b>", "won't + <b>V1</b>", "If ___, ___ will", "5+ sentences"])}
</div>"""


def day2():  # Thu Dec 24: holidays here and there (comparatives)
    return f"""<div class="act full">
  {head(2, "Thursday", "Dec 24 · Christmas Eve", "Holidays Here and There", "Comparatives", "✍️ Writing")}
  {rules_html([
      ("short words", ["adjective + -er", "than"], "Boston is colder than my country."),
      ("long words", ["more", "adjective", "than"], "Food here is more expensive."),
      ("special", ["good ➜ better", "bad ➜ worse"], "My mom's food is better!"),
  ], hot=("than", "more"))}
  <h2>Read the models. Two people, two different answers.</h2>
  {models_html([
      ("Mandy", "Christmas Eve at home with her kids",
       "Tonight is Christmas Eve! In my country, Christmas is **warmer than** here. "
       "The parties are **louder** and **longer**. We dance in the street! Here, Christmas is **quieter**, "
       "but the lights are **more beautiful**. Food here is **more expensive than** in my country. "
       "My kids like Christmas here **better** because they love the snow."),
      ("Kevin", "Working tonight. His favorite holiday is New Year's Eve.",
       "I am working tonight, so Christmas Eve is quiet for me. In my country, Christmas Eve is "
       "**more important than** Christmas Day. We eat tamales at midnight. Here, Christmas Day is **bigger**. "
       "But my favorite holiday is New Year's Eve. It is **happier** and **louder than** Christmas, "
       "and the fireworks are **better**!"),
  ])}
  <div class="task">How do <b>YOU</b> spend this holiday? Compare a holiday <b>here</b> and in <b>your country</b>.</div>
  <div class="taskbody">
    <div class="cue">No Christmas for you? No problem. Write about your <b>favorite holiday</b>. When is it? What do you do? Compare it here and there.</div>
    <div class="ideas"><b>Ideas:</b> colder · warmer · bigger · smaller · louder · quieter · busier · more expensive · more beautiful · more important · better · worse</div>
    <div class="starters"><span>On Christmas, I usually ___.</span><span>My favorite holiday is ___ because ___.</span><span>In my country, ___ is ___er than here.</span><span>Here, ___ is more ___.</span></div>
    <div class="write"></div>
  </div>
  {checkrow(["-er than", "more ___ than", "better / worse", "5+ sentences"])}
</div>"""


def video_act(n, day, date, title, key):
    v = VIDEOS[key]
    qs = "".join(f'<div class="vq"><span class="qn">{i}.</span><span class="qt">{q}</span></div>'
                 f'{lines(1, "write short")}' for i, (q, _a) in enumerate(v["questions"], 1))
    return f"""<div class="act half">
  {head(n, day, date, title, v["length"] + " video", "📱 Watch")}
  <div class="vid">
    <div class="qrbox">{qr_svg(key, v["url"])}<span>Scan with your phone camera</span></div>
    <div class="vbody">
      <p class="vintro">{v["intro"]}</p>
      <p class="vtip"><b>Tip:</b> Turn on captions (CC). Watch 2 times!</p>
      {qs}
    </div>
  </div>
  <div class="vq talk"><span class="qn">★</span><span class="qt">{v["talk"]}</span></div>
  {lines(2, "write short")}
  {checkrow(["I watched it 2 times", "I answered in sentences"])}
</div>"""


def reading_act(n, day, date):
    r = READING
    story = "".join(f"<p>{para}</p>" for para in r["story"])
    qs = "".join(f'<div class="vq"><span class="qn">{i}.</span><span class="qt">{q}</span></div>'
                 f'{lines(1, "write short")}' for i, (q, _a) in enumerate(r["questions"], 1))
    return f"""<div class="act half">
  {head(n, day, date, r["title"], "Short reading", "📖 Read")}
  <p class="vintro">{r["intro"]} <i>Read it 2 times.</i></p>
  <div class="story">{story}</div>
  {qs}
  <div class="vq talk"><span class="qn">★</span><span class="qt">{r["talk"]}</span></div>
  {lines(1, "write short")}
  {checkrow(["I read it 2 times", "I answered in sentences"])}
</div>"""


RECEIPT_ITEMS = [("Winter coat", "89.99", "SALE 40% OFF"), ("Gloves", "12.50", ""),
                 ("Rice, 20 lb bag", "18.75", ""), ("55-inch TV", "1,199.00", "")]


def receipt():
    items = "".join(f'<div class="rl"><span>{n}</span><span>{p}</span></div>' + (f'<div class="rs">{s}</div>' if s else "")
                    for n, p, s in RECEIPT_ITEMS)
    return f"""<div class="receipt">
    <div class="rh"><b>CORNER MARKET</b><span>1475 Washington Street</span><span>Boston, MA 02118</span><span>(617) 555-0193</span></div>
    <div class="rl"><span>12/26/2026</span><span>2:45 PM</span></div>
    <div class="rdash"></div>
    {items}
    <div class="rdash"></div>
    <div class="rl"><span>Subtotal</span><span>1,320.24</span></div>
    <div class="rl"><span>Tax 6.25%</span><span>74.94</span></div>
    <div class="rl rt"><span>TOTAL</span><span>$1,395.18</span></div>
    <div class="rdash"></div>
    <div class="rf">You saved $60.00 today!<br>Happy New Year!</div>
  </div>"""


def day4():  # Sat Dec 26: number hunt (with a printed receipt)
    rows = "".join(f'<tr><td class="w">{w}</td><td></td><td></td></tr>' for w in
                   ["the date", "the phone number", "the address (house number)", "a percent (%)", "the total (1,000+)"])
    return f"""<div class="act half">
  {head(4, "Saturday", "Dec 26", "Number Hunt", "Numbers in words", "🔢 Real life")}
  <p class="lead">After Christmas, stores have big sales! Read this receipt. Find the numbers. Write them in <b>words</b>. <i>Have a real receipt? You can use it too!</i></p>
  <div class="huntwrap">
  {receipt()}
  <table class="hunt">
    <tr><th>Find…</th><th style="width:0.95in">Number</th><th>In words</th></tr>
    <tr class="ex"><td class="w">example: the gloves</td><td>$12.50</td><td>twelve fifty</td></tr>
    {rows}
  </table>
  </div>
  {checkrow(["hyphens: twenty-six", "phone numbers one by one", "no \"and\" inside numbers"], teacher=True)}
</div>"""


TEXTS = [
    "Hi! I have <u>went</u> to the store today.",
    "My sister <u>live</u> in New York.",
    "She has lived there <u>since</u> three years.",
    "Yesterday we <u>eat</u> tamales together.",
    "New York is <u>more cold</u> than Boston!",
    "I should <u>to buy</u> a new coat.",
]


TIMES = ["10:02 AM", "10:02 AM", "10:03 AM", "10:05 AM", "10:05 AM", "10:06 AM"]


def day5():  # Sun Dec 27: fix Kevin's texts (a phone on the left, fix lines on the right)
    bubbles = "".join(f'<div class="msg"><span class="mn">{i}</span><p>{t}</p></div>'
                      + (f'<div class="stamp-t">{TIMES[i - 1]}</div>' if i in (1, 4) else "")
                      for i, t in enumerate(TEXTS, 1))
    fixes = "".join(f'<div class="fixrow"><span class="mn">{i}</span><span class="ln"></span></div>' for i in range(1, 7))
    return f"""<div class="act half">
  {head(5, "Sunday", "Dec 27", "Fix Kevin's Texts", "Fall grammar review", "🧩 Grammar")}
  <p class="lead">Kevin sent you 6 texts. Each one has <b>1 mistake</b> (underlined). Write the correct words.</p>
  <div class="textwrap">
    <div class="phone">
      <div class="notch"></div>
      <div class="ph-head"><span class="back">‹</span><span class="avatar">K</span><span class="pname">Kevin</span></div>
      <div class="ph-body"><div class="stamp-t">Sunday</div>{bubbles}</div>
      <div class="ph-input"><span>Text message</span><span class="send">↑</span></div>
    </div>
    <div class="fixcol">
      <div class="fixhead">Fix it! Write the correct words.</div>
      <div class="fixex"><i>Example:</i> &nbsp;I <u>goed</u> home. ➜ <b>went</b></div>
      {fixes}
      <div class="fixhead reply">★ Text Kevin back! 1–2 sentences about your break.</div>
      <div class="replybubble"></div>
    </div>
  </div>
  {checkrow(["6 fixes", "1 text back"], teacher=True)}
</div>"""


def day6():  # Mon Dec 28: how long interview
    rows = "".join(f'<tr><td class="w">{q}</td><td></td></tr>' for q in [
        "How long have you lived <b>at your address</b>?",
        "How long have you <b>worked</b> at your job? / <b>had</b> your phone?",
        "How long have you <b>known</b> your best friend?",
    ])
    return f"""<div class="act half">
  {head(6, "Monday", "Dec 28", "How Long? Interview", "for · since", "🗣️ Speaking")}
  <p class="lead">Talk to someone <b>in English</b>: a family member, a neighbor, a coworker, or call a classmate! Ask 3 questions. Write their answers as sentences with <b>for</b> or <b>since</b>.</p>
  <p class="who-row">I talked to: <span class="fillin"></span></p>
  <table class="hunt int">
    <tr><th>Ask</th><th>Write the answer (he / she has + V3…)</th></tr>
    <tr class="ex"><td class="w">example: How long have you lived in Boston?</td><td>My neighbor has lived in Boston for ten years.</td></tr>
    {rows}
  </table>
  {checkrow(["for + how much time", "since + start point", "has + <b>V3</b>"], teacher=True)}
</div>"""


def app_icon():
    import base64
    return "data:image/png;base64," + base64.b64encode((HERE / "app-icon.png").read_bytes()).decode()


def day7():  # Tue Dec 29: app game. App-first steps (most learners use the home-screen app); QR only as a backup.
    steps = "".join(f'<div class="astep"><span class="mn">{i}</span><span>{s}</span></div>' for i, s in enumerate([
        'Tap the <b>My ESOL</b> app on your home screen.',
        'Tap <b>☰</b> (menu) ➜ <b>Course Map</b>.',
        'Go back to <b>Week 12 · Spending + Budgeting</b>.',
        'Tap <b>Number Tower</b>. Play! You earn points.',
    ], 1))
    return f"""<div class="act half">
  {head(7, "Tuesday", "Dec 29", "It's Tuesday! Play in the App", "Number Tower", "📱 App game")}
  <div class="vid">
    <div class="appbox"><img src="{app_icon()}" alt="My ESOL app icon"><span>My ESOL</span></div>
    <div class="vbody">
      <p class="vintro">No class today, so play at home!</p>
      {steps}
    </div>
    <div class="qrbox tiny">{qr_svg("number-tower", APP_GAME_URL)}<span>No app? Scan here.</span></div>
  </div>
  <div class="vq"><span class="qn">1.</span><span class="qt">What floor did you get to?</span></div>{lines(1, "write short")}
  <div class="vq"><span class="qn">2.</span><span class="qt">Write 3 numbers from the game in words.</span></div>{lines(3, "write short")}
  {checkrow(["I played 10+ minutes", "3 numbers in words"], teacher=True)}
</div>"""


def day8():  # Wed Dec 30: winter food (present simple + V2)
    return f"""<div class="act half">
  {head(8, "Wednesday", "Dec 30", "A Winter Food I Love", "V1 · V1-s · V2", "✍️ Writing")}
  {models_html([
      ("Mandy", "Chicken soup",
       "My favorite winter food is chicken soup. My mother always **made** it when it **was** cold. "
       "Now I **make** it every Sunday. It **has** rice, carrots, and a lot of garlic."),
      ("Kevin", "Hot chocolate",
       "I love hot chocolate with cinnamon. My grandmother **made** it every December. "
       "Now I **buy** it at the store, but hers **was** better!"),
  ])}
  <div class="task">What is <b>YOUR</b> favorite winter or holiday food? Who made it? Who makes it now?</div>
  <div class="taskbody">
    <div class="starters"><span>My favorite winter food is ___.</span><span>My ___ made it ___.</span><span>Now I ___.</span><span>It has ___.</span></div>
    {lines(4)}
  </div>
  {checkrow(["<b>V2</b> for the past", "<b>V1 / V1-s</b> for now", "4+ sentences"])}
</div>"""


def day10():  # Fri Jan 1: goals
    return f"""<div class="act half">
  {head(10, "Friday", "Jan 1 · New Year's Day", "Hello, 2027!", "will + because", "✍️ Writing")}
  {models_html([
      ("Mandy", "Goals for her family",
       "In 2027, I **will walk** every morning **because** I want more energy. "
       "I **will speak** English at my kids' school. This fall, I **learned** for and since!"),
      ("Kevin", "Goals for work",
       "In 2027, I **will save** $50 every month **because** I want to visit my mom. "
       "I **will practice** English at work. This fall, I **learned** a lot of new verbs."),
  ])}
  <div class="task">Write 3 goals for <b>YOUR</b> 2027 + 1 thing you learned this fall. <b>Your goals, your life!</b></div>
  <div class="taskbody">
    <div class="starters"><span>In 2027, I will ___ because ___.</span><span>I won't ___.</span><span>This fall, I learned ___.</span></div>
    {lines(4)}
  </div>
  {checkrow(["will + <b>V1</b>", "because", "1 thing I learned (<b>V2</b>)"])}
</div>"""


def postcard():
    return f"""<div class="act full pc">
  <div class="top">
    <div class="daybadge"><span class="d">Bonus</span><span class="n">★</span></div>
    <div class="toptxt"><span class="when">Sat Jan 2 – Mon Jan 4 · catch-up days</span><h1>A Postcard to Georgia</h1></div>
    <div class="gram"><span class="kind">✍️ Writing</span><b>V2 · will</b></div>
  </div>
  <p class="lead">Your teacher is in <b>Athens, Georgia</b> for the holidays. Write her a postcard about <b>YOUR</b> break! What did you do (<b>V2</b>)? What will you do in January (<b>will</b>)?</p>
  <p class="lead small">Missed a day? These are catch-up days. Finish that day first, then write your postcard.</p>
  <div class="card">
    <div class="cardl">
      <div class="starters"><span>Dear Teacher,</span><span>My break was ___.</span><span>I ___ (V2).</span><span>In January, I will ___.</span><span>Have you ___?</span></div>
      {lines(9)}
      <p class="sign">From: <span class="fillin"></span></p>
    </div>
    <div class="cardr">
      <div class="stamp">🍑<span>GEORGIA</span></div>
      <div class="addr"><span>To: My English Teacher</span><span>Athens, Georgia</span><span>U.S.A.</span></div>
      <div class="pcpic"><span>Draw something from <b>your</b> break here!</span></div>
    </div>
  </div>
  <div class="peach-bonus">
    <div class="qrbox sm">{qr_svg("peaches", PEACH_URL)}<span>2-minute video</span></div>
    <div class="vbody">
      <p class="vintro"><b>Bonus video: Georgia is "the Peach State"!</b> Watch a Georgia farmer pick and pack peaches.</p>
      <div class="vq"><span class="qn">?</span><span class="qt">How many pounds of peaches go in one bin?</span></div>{lines(1, "write short")}
    </div>
  </div>
  <div class="vq talk"><span class="qn">?</span><span class="qt"><b>Tuesday questions.</b> Write 2 questions for a classmate about their break. You will ask them on January 5!</span></div>
  <div class="qline">1.<span class="ln">?</span></div>
  <div class="qline">2.<span class="ln">?</span></div>
  {checkrow(["<b>V2</b> for my break", "will for January", "2 questions"])}
</div>"""


DAYS_LIST = [
    ("Wed Dec 23", "My Break Plans", "✍️ Writing"),
    ("Thu Dec 24", "Holidays Here and There", "✍️ Writing"),
    ("Fri Dec 25", "Mandy’s First Snow", "📖 Read"),
    ("Sat Dec 26", "Number Hunt", "🔢 Real life"),
    ("Sun Dec 27", "Fix Kevin's Texts", "🧩 Grammar"),
    ("Mon Dec 28", "How Long? Interview", "🗣️ Speaking"),
    ("Tue Dec 29", "Play in the App", "📱 App game"),
    ("Wed Dec 30", "A Winter Food I Love", "✍️ Writing"),
    ("Thu Dec 31", "", "📱 Watch"),
    ("Fri Jan 1", "Hello, 2027!", "✍️ Writing"),
]


def cover():
    days = list(DAYS_LIST)
    days[8] = (days[8][0], VIDEOS["dec31"]["short"], days[8][2])
    cal = "".join(f'<div><span class="d"><span>Day {i} · {d}</span><span class="cb"></span></span>'
                  f'<span class="t">{t}</span><span class="g">{k}</span></div>' for i, (d, t, k) in enumerate(days, 1))
    cal += ('<div class="extra"><span class="d"><span>Sat Jan 2 – Mon Jan 4</span><span class="cb"></span></span>'
            '<span class="t">Catch-up + Bonus</span><span class="g">A postcard to Georgia</span></div>')
    bank = "".join(f"<p><b>{k}:</b> {v}</p>" for k, v in WORD_BANK)
    half = len(VERBS) // 2

    def vt(rows):
        body = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in rows)
        return f'<table class="verbs"><tr><th>V1</th><th>V2</th><th>V3</th></tr>{body}</table>'

    return f"""
  <h1>My Winter Break Packet</h1>
  <div class="sub">10 days · 10 short activities · Wednesday, December 23 to Friday, January 1</div>
  <div class="name-row">Name:<span class="fill"></span></div>
  <div class="prize">
    <div class="peach">🍑</div>
    <div><b>Bring back your finished packet on {RETURN_DATE}<br>and get a goody bag from Georgia!</b>
    <span>Your teacher is going home to Athens, Georgia for the holidays. She will bring back a surprise for you.</span></div>
  </div>
  <h2>How it works</h2>
  <div class="how">
    <div><b class="n">1</b><span>Do <b>1 activity a day</b>. Most take 10 minutes.</span></div>
    <div><b class="n">2</b><span>📱 = scan the QR code with your <b>phone camera</b>.</span></div>
    <div><b class="n">3</b><span>✍️ = read Mandy and Kevin. Then write about <b>YOUR</b> life.</span></div>
    <div><b class="n">4</b><span>Check the box when you finish. Mistakes are OK!</span></div>
  </div>
  <h2>My 10 days <span style="font-weight:normal;font-size:13px">(check the box when you finish)</span></h2>
  <div class="cal">{cal}</div>
  <h2>Winter word bank</h2>
  <div class="bank">{bank}</div>
  <h2>Verbs you will use</h2>
  <div class="vwrap">{vt(VERBS[:half])}{vt(VERBS[half:])}</div>"""


# ---------------------------------------------------------------- css
CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif; color: #000; background: #fff; font-size: 14px; line-height: 1.35; }
.page { width: 8.5in; height: 11in; padding: 0.35in 0.5in 0.3in; display: flex; flex-direction: column; overflow: hidden; break-after: page; }
@media screen { body { background: #e6e6e6; padding: 24px 0; } .page { background: #fff; margin: 0 auto 24px; box-shadow: 0 1px 4px rgba(0,0,0,.25); } }
@media print { @page { size: letter portrait; margin: 0; } }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.cb { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000; vertical-align: -2px; margin-right: 5px; flex: none; background: #fff; }
.chip { border: 1.5px solid #000; padding: 0 7px; font-size: 13px; white-space: nowrap; }
.chip.v { border-style: dashed; font-weight: bold; }
.chip.hot { background: #000; color: #fff; font-weight: bold; }
.plus { font-weight: bold; }

.act { display: flex; flex-direction: column; }
.act.full { flex: 1; min-height: 0; }
.act.half { height: 5.05in; overflow: hidden; }
.act.half + .act.half { border-top: 2.5px dashed #000; padding-top: 10px; margin-top: 8px; }

.top { display: flex; align-items: stretch; gap: 12px; border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 7px; }
.daybadge { flex: none; background: #000; color: #fff; border-radius: 8px; padding: 3px 12px; text-align: center; line-height: 1.1; display: flex; flex-direction: column; justify-content: center; }
.daybadge .d { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
.daybadge .n { font-size: 24px; font-weight: bold; }
.toptxt { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.toptxt .when { font-size: 14px; }
.toptxt h1 { font-size: 24px; line-height: 1.1; }
.gram { flex: none; text-align: right; display: flex; flex-direction: column; justify-content: center; }
.gram b { font-size: 15px; }
.gram .kind { font-size: 13px; }

.rules { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-bottom: 8px; }
.rule { border: 1.5px solid #000; padding: 4px 8px 5px; display: flex; flex-direction: column; gap: 4px; }
.rule .lbl { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; font-weight: bold; }
.rule .f { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.rule .ex { font-style: italic; font-size: 13px; }
h2 { font-size: 15px; margin-bottom: 4px; }

.models { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 8px; }
.model { border: 2px solid #000; padding: 5px 10px 7px; }
.model .who { font-size: 15px; font-weight: bold; }
.model .ctx { font-size: 12px; font-style: italic; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 4px; }
.model p { font-size: 13.5px; line-height: 1.4; }
.model p b { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 2px; }

.task { border: 2px solid #000; background: #000; color: #fff; padding: 4px 10px; font-size: 15px; }
.taskbody { border: 2px solid #000; border-top: none; padding: 5px 10px 7px; margin-bottom: 4px; display: flex; flex-direction: column; }
.full .taskbody { flex: 1; min-height: 0; }
.cue { font-size: 13px; font-style: italic; margin-bottom: 3px; }
.ideas { font-size: 13px; margin-bottom: 4px; }
.starters { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 2px; }
.starters span { border: 1.5px dashed #000; border-radius: 12px; padding: 0 9px; font-size: 13px; font-weight: bold; }
.write { background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 0.36in, #000 0.36in, #000 calc(0.36in + 1px)); background-size: 100% calc(0.36in + 1px); }
.full .taskbody > .write:last-child { flex: 1; min-height: 0; }
.write.short { margin-bottom: 2px; }

.check { border: 1.5px dashed #000; padding: 4px 9px; font-size: 13px; display: flex; flex-wrap: wrap; gap: 3px 14px; align-items: center; }
.check .h { font-weight: bold; }
.bottom { display: flex; gap: 8px; align-items: stretch; margin-top: auto; }
.bottom .check { flex: 1; }
.tnote { flex: none; width: 2.2in; height: 0.55in; border: 1.5px solid #000; padding: 2px 7px; font-size: 12px; }
.foot { font-size: 10px; display: flex; justify-content: space-between; margin-top: 3px; }

.lead { font-size: 14px; margin-bottom: 6px; }
.lead.small { font-size: 13px; font-style: italic; }
.vid { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 4px; }
.qrbox { flex: none; width: 1.45in; display: flex; flex-direction: column; align-items: center; gap: 3px; border: 2px solid #000; border-radius: 10px; padding: 6px; }
.qrbox .qrsvg { width: 1.25in; height: 1.25in; }
.qrbox span { font-size: 11px; text-align: center; font-weight: bold; }
.appbox { flex: none; width: 1.05in; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.appbox img { width: 0.85in; height: 0.85in; border-radius: 0.2in; }
.appbox span { font-size: 13px; font-weight: bold; }
.astep { display: flex; gap: 8px; align-items: center; font-size: 14.5px; margin-bottom: 5px; }
.qrbox.tiny { width: 1.25in; border-style: dashed; }
.qrbox.tiny .qrsvg { width: 1.05in; height: 1.05in; }
.vbody { flex: 1; display: flex; flex-direction: column; }
.vintro { font-size: 14px; margin-bottom: 3px; }
.vtip { font-size: 12.5px; font-style: italic; margin-bottom: 2px; }
.vq { display: flex; gap: 6px; font-size: 14px; font-weight: bold; margin-top: 3px; }
.vq .qn { flex: none; }
.story { border: 1.5px solid #000; border-radius: 8px; padding: 6px 12px; margin: 2px 0 4px; }
.story p { font-size: 15px; line-height: 1.4; margin: 3px 0; }
.vq.talk { border-top: 1.5px dashed #000; padding-top: 4px; margin-top: 4px; }

.huntwrap { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 6px; }
.huntwrap table.hunt { flex: 1; }
table.hunt { width: 100%; border-collapse: collapse; font-size: 13.5px; margin-bottom: 6px; }
table.hunt th { background: #000; color: #fff; text-align: left; padding: 3px 8px; }
table.hunt td { border: 1.5px solid #000; height: 0.45in; padding: 2px 8px; }
table.hunt td.w { width: 1.35in; font-weight: bold; }
table.hunt tr.ex td { font-style: italic; height: auto; padding: 4px 8px; }
table.hunt.int td.w { width: 3.1in; font-weight: normal; }
table.hunt.int td { height: 0.5in; }
.receipt { flex: none; width: 2.25in; border: 1.5px solid #000; padding: 6px 9px; font-family: "Courier New", Courier, monospace; font-size: 11.5px; line-height: 1.3; background: #fafafa; }
.receipt .rh { display: flex; flex-direction: column; align-items: center; margin-bottom: 4px; }
.receipt .rh b { font-size: 14px; letter-spacing: .08em; }
.receipt .rl { display: flex; justify-content: space-between; gap: 6px; }
.receipt .rs { font-size: 10.5px; font-weight: bold; padding-left: 8px; }
.receipt .rt { font-weight: bold; font-size: 13px; }
.receipt .rdash { border-top: 1.5px dashed #000; margin: 3px 0; }
.receipt .rf { text-align: center; font-size: 11px; margin-top: 2px; }
.who-row { display: flex; gap: 8px; align-items: flex-end; font-weight: bold; margin-bottom: 6px; }
.fillin { flex: 1; border-bottom: 1.5px solid #000; height: 20px; display: inline-block; min-width: 2in; }

.textwrap { display: flex; gap: 16px; align-items: flex-start; }
.phone { flex: none; width: 3.05in; border: 3px solid #000; border-radius: 30px; padding: 8px 8px 10px; position: relative; background: #fff; }
.notch { width: 0.9in; height: 9px; background: #000; border-radius: 0 0 8px 8px; margin: -8px auto 4px; }
.ph-head { display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #999; padding: 0 4px 4px; }
.ph-head .back { font-size: 20px; line-height: 1; }
.ph-head .avatar { width: 22px; height: 22px; border-radius: 50%; background: #000; color: #fff; display: grid; place-items: center; font-size: 12px; font-weight: bold; }
.ph-head .pname { font-weight: bold; font-size: 14px; }
.ph-body { display: flex; flex-direction: column; gap: 4px; padding: 4px 2px; }
.stamp-t { text-align: center; font-size: 10px; color: #555; }
.msg { display: flex; align-items: center; gap: 5px; }
.msg p { background: #e6e6e6; border-radius: 14px 14px 14px 4px; padding: 3px 10px; font-size: 13px; line-height: 1.3; max-width: 2.45in; }
.msg u, .fixex u { text-decoration-thickness: 2px; text-underline-offset: 2px; }
.mn { flex: none; width: 18px; height: 18px; border-radius: 50%; background: #000; color: #fff; display: grid; place-items: center; font-size: 11px; font-weight: bold; }
.ph-input { display: flex; justify-content: space-between; align-items: center; border: 1.2px solid #999; border-radius: 14px; padding: 2px 4px 2px 10px; font-size: 11px; color: #777; margin-top: 3px; }
.ph-input .send { width: 18px; height: 18px; border-radius: 50%; background: #000; color: #fff; display: grid; place-items: center; font-size: 11px; }
.fixcol { flex: 1; display: flex; flex-direction: column; }
.fixhead { font-weight: bold; font-size: 14px; margin-bottom: 2px; }
.fixhead.reply { margin-top: 8px; }
.fixex { font-size: 13px; margin-bottom: 2px; }
.fixrow { display: flex; align-items: flex-end; gap: 8px; height: 0.33in; }
.fixrow .ln { flex: 1; border-bottom: 1px solid #000; height: 100%; }
.fixrow .mn { margin-bottom: 3px; }
.replybubble { border: 1.5px solid #000; border-radius: 16px 16px 4px 16px; height: 0.75in; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 0.34in, #bbb 0.34in, #bbb calc(0.34in + 1px)); }

/* cover */
.cover h1 { font-size: 34px; line-height: 1.05; }
.cover .sub { font-size: 16px; font-style: italic; margin-top: 2px; }
.name-row { display: flex; gap: 14px; align-items: flex-end; font-size: 18px; font-weight: bold; margin: 10px 0 10px; }
.name-row .fill { flex: 1; border-bottom: 2px solid #000; height: 26px; }
.prize { display: flex; gap: 14px; align-items: center; border: 3px solid #000; border-radius: 14px; padding: 8px 14px; margin-bottom: 10px; }
.prize .peach { font-size: 44px; line-height: 1; }
.prize b { font-size: 17px; display: block; }
.prize span { font-size: 13.5px; }
.how { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 10px; }
.how div { border: 1.5px solid #000; padding: 5px 8px; font-size: 13px; display: flex; gap: 7px; align-items: flex-start; }
.how b.n { flex: none; width: 22px; height: 22px; border-radius: 50%; background: #000; color: #fff; display: grid; place-items: center; font-size: 13px; }
.cal { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px; }
.cal div { border: 2px solid #000; padding: 4px 8px; display: flex; flex-direction: column; gap: 1px; }
.cal div.extra { grid-column: span 2; border-style: dashed; }
.cal .d { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; display: flex; justify-content: space-between; }
.cal .t { font-size: 14.5px; font-weight: bold; line-height: 1.2; }
.cal .g { font-size: 12px; }
.bank { border: 2px solid #000; padding: 5px 10px; margin-bottom: 10px; }
.bank p { font-size: 13px; margin-bottom: 2px; }
table.verbs { width: 100%; border-collapse: collapse; font-size: 13px; }
table.verbs th, table.verbs td { border: 1.5px solid #000; padding: 1px 7px; text-align: left; }
table.verbs th { background: #000; color: #fff; }
.vwrap { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* postcard */
.peach-bonus { display: flex; gap: 12px; align-items: center; border: 2px solid #000; border-radius: 10px; padding: 6px 10px; margin-bottom: 4px; }
.qrbox.sm { width: 1.3in; border: none; padding: 0; }
.qrbox.sm .qrsvg { width: 1.2in; height: 1.2in; }
.pc .card { border: 2.5px solid #000; border-radius: 6px; display: grid; grid-template-columns: 1.45fr 1fr; margin-bottom: 8px; }
.pc .cardl { padding: 8px 12px; border-right: 1.5px solid #000; display: flex; flex-direction: column; gap: 4px; }
.pc .cardr { padding: 8px 12px; display: flex; flex-direction: column; gap: 10px; }
.pc .sign { display: flex; gap: 8px; align-items: flex-end; font-weight: bold; }
.stamp { align-self: flex-end; width: 0.95in; height: 1.1in; border: 2px dashed #000; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 34px; }
.stamp span { font-size: 11px; font-weight: bold; letter-spacing: .1em; }
.addr { display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
.addr span { border-bottom: 1px solid #000; padding-bottom: 2px; }
.pcpic { flex: 1; border: 1.5px dashed #000; border-radius: 8px; display: flex; align-items: flex-end; justify-content: center; padding: 6px; font-size: 12px; font-style: italic; min-height: 1.6in; }
.qline { display: flex; gap: 6px; align-items: flex-end; height: 0.36in; font-weight: bold; }
.qline .ln { flex: 1; border-bottom: 1px solid #000; height: 100%; text-align: right; font-size: 18px; }
"""


def build():
    pages = [
        page(cover(), 1, "cover"),
        page(day1(), 2),
        page(day2(), 3),
        page(reading_act(3, "Friday", "Dec 25 · Christmas Day") + day4(), 4),
        page(day5() + day6(), 5),
        page(day7() + day8(), 6),
        page(video_act(9, "Thursday", "Dec 31 · New Year's Eve", VIDEOS["dec31"]["title"], "dec31") + day10(), 7),
        page(postcard(), 8),
    ]
    html = (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Winter Break Packet</title>'
            f'{FONT}<style>{CSS}</style></head><body>{"".join(pages)}</body></html>')
    path = HERE / "winter-break-packet.html"
    path.write_text(html)
    pdf = path.with_suffix(".pdf")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=6000",
                    f"--print-to-pdf={pdf}", path.resolve().as_uri()], check=True, capture_output=True)
    n = re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout).group(1)
    print(f"{pdf.name}: {n} pages{'' if n == str(PAGES) else f'  <-- expected {PAGES}'}")


if __name__ == "__main__":
    build()
