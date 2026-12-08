#!/usr/bin/env python3
"""Week 13 Tuesday stations, Tue 12/8/26 (moved from Tue 12/1 for the Thanksgiving shift): numbers practice
(after the Thu 12/3 English Numbers lesson) with money, plus have you ever / just / already / yet in the game.

Quiz verbs: buy, sell. Vocab: returns and financial problems (exchange, refund,
withdraw, deposit, charge, dispute). Stations: 1 WARM-UP (numbers writing + buy/sell + write about you), 2 SPEAK (B/V + i/ee review),
3 GAME (Roll & Talk: dice conversation game, every answer has a number; a 1-page answer-ideas sheet stays on the table), 4 REAL WORLD (receipt + return policy).
Page 10 (finished early): number challenge. Number rules match the Week 12 numbers lesson: no "and" inside numbers.

    python3 build-week13-stations.py
writes the HTML and PDFs next to this file. The stores, people, and numbers are made up.
Receipt tax follows Massachusetts: 6.25%, clothing under $175 not taxed.
"""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
import stations_lib as L  # noqa: E402

STEM = "week13-day1-2026-12-08"
BUY = ("buy", "buys", "buying", "bought", "bought")
SELL = ("sell", "sells", "selling", "sold", "sold")
STATIONS = [
    ("PRACTICE", "Numbers, money words, buy / sell, then writing. On your own. A teacher will visit.", "Pages 2&ndash;3"),
    ("SPEAK", "Sound review: B/V and i/ee. With a teacher.", "Pages 4&ndash;5"),
    ("GAME", "Roll &amp; Talk. With your group. Bring dice.", "Pages 6&ndash;7"),
    ("REAL WORLD", "With your group. A teacher will visit.", "Pages 8&ndash;9 + 2 color pages on the table"),
]


# Page 1, everyone, 6:00-6:10 (like Week 12): question -> model answer -> learner writes their own answer.
WARM_QS = [  # (question, model answer, other answers)
    ("About how many people live in your city or town?",
     "About <b>50,000</b> people live in my town.",
     "About 700,000 people live in my city. &middot; I don&rsquo;t know! Maybe 100,000."),
    ("What year did you start your first job?",
     "I <b>started</b> my first job in <b>1999</b>.",
     "I started my first job in 2015. &middot; I started cleaning houses in 2021."),
    ("What time do you wake up on a work day?",
     "I wake up at <b>5:30</b>.", "I wake up at 4:45. &middot; I don&rsquo;t use an alarm. I wake up at 7:00."),
    ("What did you buy last week? How much was it?",
     "I <b>bought</b> a winter hat. It was <b>$12</b>.",
     "I bought diapers. They were $30. &middot; I bought a phone charger for $15."),
    ("How many hours do you work in a week?",
     "I work <b>40</b> hours a week.",
     "I work 25 hours a week. &middot; I don&rsquo;t work right now. I take care of my kids."),
    ("What won&rsquo;t you pay more than $20 for?",
     "I won&rsquo;t pay more than <b>$20</b> for a T-shirt.",
     "I won&rsquo;t pay more than $20 for a haircut. &middot; &hellip; for a pizza."),
]


def writing_warmup(p, key):
    items = ""
    for i, (q, model, other) in enumerate(WARM_QS, 1):
        items += f"""  <div class="wq">
    <div class="q"><b class="n">{i}.</b> {q}</div>
    <div class="model">Example: {model}</div><div class="alt">Other answers: {other}</div>
    {p.ln("<i>answers vary</i>")}
  </div>
"""
    body = L.NAME_STRIP + f"""  <div class="station-bar"><div class="label">WRITING WARM-UP<span>everyone &middot; 10 minutes</span></div><div class="pg">Page 1</div></div>
  <p class="how">Read the question and the example. Then write <b>your</b> answer. <b>You make up the answer.</b> Use <b>your own numbers</b>. Write numbers as numbers: 5:30, $12, 2015.</p>
  <div class="key wkey">
    <div><b>Years:</b> 1999 = nineteen ninety-nine<br>2015 = twenty fifteen</div>
    <div><b>Big numbers:</b> use a comma<br>50,000 = fifty thousand</div>
    <div><b>Last week / in 1999</b> &rarr; <b>V2</b><br>bought &middot; started &middot; was</div>
  </div>
{items}  <p class="star bottom"><b>&#9733; Star your best answer.</b> Read it out loud to a teacher. Say the numbers in English!</p>"""
    tag = '<div class="keytag">ANSWER KEY</div>' if key else ""
    return f'<section class="page">{tag}\n{body}\n</section>\n'


NUMS = [("2011", "a year", "twenty eleven / two thousand eleven"),
        ("1987", "a year", "nineteen eighty-seven"),
        ("2,500", "a number", "two thousand five hundred"),
        ("18,040", "a number", "eighteen thousand forty"),
        ("$1,250", "money", "one thousand two hundred fifty dollars"),
        ("$300", "fix it: <s>three hundreds dollars</s>", "three hundred dollars")]
VOCAB = [("This $24.99 shirt is too small. I want to {} it for a medium.", "exchange"),
         ("The store didn&rsquo;t {} my $40. They gave me a gift card.", "refund"),
         ("Can I {} $200 from this ATM?", "withdraw"),
         ("I {} $300 into my savings account every month.", "deposit"),
         ("The gym {} me $35 two times this month!", "charged"),
         ("Call the bank to {} the extra $35 charge.", "dispute")]
FORMS = [("<b>Every Saturday</b>, my brother {} apples for $1.99 a pound. (sell)", "sells"),
         ("<b>Yesterday</b>, she didn&rsquo;t {} her couch for $50. (sell)", "sell"),
         ("<b>In 2019</b>, my uncle {} his car for $3,000. (sell)", "sold"),
         ("<b>Have</b> you ever {} something for more than $500? (buy)", "bought")]


def warmup(p, key):
    nums = "".join(f'<div><b>{chr(96 + i)}.</b> <b>{n}</b> <span class="small">({h})</span><br>{p.b(a, "wide")}</div>'
                   for i, (n, h, a) in enumerate(NUMS, 1))
    voc = "".join(f'<li><b class="n">{i}.</b> {t.format(p.b(a))}</li>' for i, (t, a) in enumerate(VOCAB, 1))
    frm = "".join(f'<li><b class="n">{i}.</b> {t.format(p.b(a))}</li>' for i, (t, a) in enumerate(FORMS, 1))
    page2 = f"""  <div class="task">
    <h2>1. Numbers: write it the way we say it</h2>
    <p class="how">Remember: no <b>and</b> inside a number &middot; no <b>-s</b> on hundred / thousand &middot; hyphen for 21&ndash;99 (forty-five).</p>
    <div class="numgrid">{nums}</div>
  </div>
  <div class="task">
    <h2>2. Money words</h2>
    <p class="how">Use every word once. Change the verb form if needed.</p>
    <div class="bank"><span>refund</span> <span>withdraw</span> <span>exchange</span> <span>charge</span> <span>dispute</span> <span>deposit</span></div>
    <ol class="items wu-tight">{voc}</ol>
  </div>
  <div class="task">
    <h2>3. Quiz verbs: buy and sell</h2>
    <p class="how">Write the other forms. <i>Buy</i> and <i>sell</i> are on this week&rsquo;s quiz!</p>
    {L.forms_table([BUY, SELL], p)}
    <p class="how" style="margin-top:6px;">Look at the <b>bold</b> clue words. Write the correct form.</p>
    <ol class="items wu-tight">{frm}</ol>
  </div>"""
    page3 = f"""  <div class="task">
    <h2>4. Write: a good buy or a bad buy?</h2>
    <p class="how" style="font-size:18px;">Write about <b>one thing you bought</b>. Was it a good buy or a bad buy? <b>You choose what to write about.</b> Write <b>5&ndash;6 sentences</b>.</p>
    <div class="models">
      <div><b>Mandy: a good buy</b><br>In 2023, I bought winter boots at a discount store. They were only $45. They are warm, and I still wear them every day. It was a very good buy!</div>
      <div><b>Kevin: a bad buy</b><br>Last year, I bought a phone online for $120. After two weeks, it stopped working. I wanted a refund, but the store said no. I will never buy a phone online again.</div>
    </div>
    <div class="usebox">
      <div class="uh">Check your writing:</div>
      <div>&#9744; What did you buy?</div><div>&#9744; When? (a <b>year</b>)</div><div>&#9744; How much was it?</div>
      <div>&#9744; Good or bad? Why?</div><div>&#9744; I used <b>bought</b>.</div><div>&#9744; I used a <b>money word</b>.</div>
      <div class="uw">Money words: refund &middot; exchange &middot; charge &middot; deposit &middot; withdraw &middot; dispute</div>
    </div>
    {p.ln("<i>answers vary: past = V2 (bought, was, wanted); a price and a year or date</i>", 13)}
  </div>
  <p class="how bottom" style="font-size:18px;"><b>&#9733; Star your best sentence.</b> Read it to a teacher.</p>"""
    lab = "STATION 1: PRACTICE"
    return (L.page("wu3", lab, "numbers &middot; money words &middot; buy / sell", 2, page2, key)
            + L.page("wu3", lab, "writing &middot; on your own", 3, page3, key))


PAIRS = [("boat", "vote", "vote"), ("live", "leave", "live"), ("berry", "very", "very"), ("sit", "seat", "seat"),
         ("best", "vest", "best"), ("fill", "feel", "feel"), ("ban", "van", "van"), ("chip", "cheap", "cheap")]
# Part B: the two sentences differ by one sound; each has its own reply. (sentence a, reply a, sentence b, reply b)
RESPOND = [("I want to <b>leave</b> here.", "Why? What&rsquo;s wrong?",
            "I want to <b>live</b> here.", "Me too! It&rsquo;s a nice street."),
           ("Can you <b>fill</b> it?", "Sure. With water?",
            "Can you <b>feel</b> it?", "Yes. It&rsquo;s very soft."),
           ("Don&rsquo;t <b>slip</b>!", "Thanks. The floor is wet.",
            "Don&rsquo;t <b>sleep</b>!", "Sorry, I&rsquo;m so tired."),
           ("I&rsquo;m going to the <b>vet</b>.", "Oh no! Is your cat sick?",
            "I&rsquo;m going to <b>bet</b>.", "Be careful with your money!"),
           ("Did you see the <b>boat</b>?", "Yes, a big one on the water.",
            "Did you see the <b>vote</b>?", "Yes. Ana won!")]
BINGO = ["vote", "boat", "very", "berry", "vest", "best", "live", "leave", "fill", "feel", "chip", "cheap"]
# Part D: the teacher reads each item and price. Prices test 13/30 (teen vs ty) inside B/V and i/ee words.
SHOP = [("a big bag of beans", 13), ("a warm vest", 30), ("cheap sheets", 15),
        ("a box of berries", 5), ("a vacuum", 80), ("green tea", 16)]
TWISTERS = ["Vivian&rsquo;s very cheap vest.", "Bill&rsquo;s sheep sleep in a big blue van.", "Is the vet&rsquo;s van very clean?"]


def speak(p, key):
    rows = "".join(
        "<tr>" + "".join(
            f'<td class="n">{j + 1}</td><td>{p.circ(PAIRS[j][0], PAIRS[j][2] == PAIRS[j][0])}</td>'
            f'<td>{p.circ(PAIRS[j][1], PAIRS[j][2] == PAIRS[j][1])}</td>' for j in (i, i + 4)) + "</tr>"
        for i in range(4))
    resp = "".join(f'<tr><td class="n">{i}</td><td><b>a.</b> {sa}<br><b>b.</b> {sb}</td>'
                   f'<td><b>a.</b> {ra}<br><b>b.</b> {rb}</td></tr>' for i, (sa, ra, sb, rb) in enumerate(RESPOND, 1))
    page4 = f"""  <h2>Two sounds you know</h2>
  <div class="rhythm">
    <div><div class="big">B / V</div><p><b>B</b> = lips together, pop! &nbsp; <b>V</b> = top teeth on bottom lip, buzz.</p><p class="small">boat / vote &middot; best / vest</p></div>
    <div><div class="big">i / ee</div><p><b>i</b> = quick, relaxed. &nbsp; <b>ee</b> = long, with a smile.</p><p class="small">live / leave &middot; sit / seat</p></div>
  </div>
  <p class="how"><b>Try it:</b> Say <i>very cheap</i>. Teeth on your lip for <b>v</b>. Smile for <b>ee</b>. Now say <i>berry chip</i>.</p>
  <div class="task">
    <h2>A. Listen and circle</h2>
    <p class="how">Your teacher says <b>one</b> word. Circle the word you hear.</p>
    <table class="pairs">{rows}</table>
  </div>
  <div class="task">
    <h2>B. Say it. They answer.</h2>
    <p class="how">Go around the group. <b>One person</b> picks sentence <b>a</b> or <b>b</b> and says it. Don&rsquo;t point! The <b>person on your right</b> says the answer that matches. Wrong answer? Say it again, slowly. Then that person picks the next sentence.</p>
    <table class="respond"><tr><th></th><th>One person says&hellip;</th><th>The person on the right answers&hellip;</th></tr>{resp}</table>
  </div>"""
    cells = "".join("<div></div>" for _ in range(9))
    shop = "".join(f'<tr><td class="n">{i}</td>{p.td(it)}{p.td(f"${pr}")}</tr>' for i, (it, pr) in enumerate(SHOP, 1))
    total = sum(pr for _, pr in SHOP)
    tw = "".join(f"<li>{t}</li>" for t in TWISTERS)
    page5 = f"""  <div class="task">
    <h2>C. Sound bingo</h2>
    <div class="bingo-wrap">
      <div class="bingo">{cells}</div>
      <div>
        <p class="how">Write <b>9 words</b> from the box, in any squares. Your teacher calls words. Hear your word? <b>&#10007;</b> it. <b>3 in a row = BINGO!</b> To win, say your 3 words. The group checks your sounds.</p>
        <div class="bank">{" ".join(f"<span>{w}</span>" for w in BINGO)}</div>
      </div>
    </div>
  </div>
  <div class="task">
    <h2>D. Shopping list: listen and write</h2>
    <p class="how">Your teacher reads a shopping list. Write the <b>thing</b> and the <b>price</b>.</p>
    <table class="shop"><tr><th></th><th>Thing</th><th style="width:22%;">Price</th></tr>{shop}</table>
    <p class="how" style="margin-top:6px;"><b>Add it up!</b> Total: {p.b(f"${total}", "short")} &nbsp; Say the total in English. {p.note(f"one hundred fifty-nine dollars")}</p>
  </div>
  <div class="task">
    <h2>E. Tongue twister challenge</h2>
    <p class="how">Say it <b>3 times</b>. Then say it <b>faster</b>. Can you say it 3 times with no mistakes?</p>
    <ol class="read-aloud">{tw}</ol>
  </div>
  <p class="pass bottom"><b>You can say &ldquo;Pass.&rdquo;</b> You never have to answer a question.</p>"""
    sub = "B/V and i/ee review &middot; with a teacher"
    return L.page("", "STATION 2: SPEAK", sub, 4, page4, key) + L.page("", "STATION 2: SPEAK", sub, 5, page5, key)


# Station 3: Roll & Talk. Roll one die = a topic row. Every answer needs a number. (topic, [4 questions])
DIE = ["&#9856;", "&#9857;", "&#9858;", "&#9859;", "&#9860;", "&#9861;"]
TOPICS = [
    ("Years", ["What year did you get your first cell phone?",
               "What year did you start English class?",
               "What is an important year in your life? Why?",
               "What year was the oldest person in your family born? (Guess!)"]),
    ("Prices", ["How much is a gallon of milk at your store?",
                "How much is a haircut near you?",
                "What is the most expensive thing you bought this year? How much was it?",
                "How much is a bus or train ride here? Is it cheap?"]),
    ("Time + how many", ["What time does your work day end?",
                         "How many languages can you speak?",
                         "How long does it take you to get to class?",
                         "How many hours do you sleep on a work night?"]),
    ("Have you ever&hellip;?", ["Have you ever bought something for more than $500? What was it?",
                                "Have you ever sold something online? How much did you get?",
                                "Have you ever won money or a prize? How much?",
                                "Have you ever paid too much for something? How much?"]),
    ("Just / already / yet", ["What have you already bought for winter? How much did it cost?",
                              "What have you just bought this week? How much was it?",
                              "How many hours have you already worked this week?",
                              "Have you paid all your bills yet this month? How many bills do you have?"]),
    ("Big numbers + fun", ["Is there a lucky number in your country? What is it?",
                           "About how many people live in your hometown?",
                           "How old is the oldest person in your family?",
                           "<b>Your choice!</b> Ask any question with a number."]),
]
FOLLOW = ["When?", "How much?", "How many?", "What year?", "Really? Why?", "Where?"]
# Page 7 reminder box: each follow-up word with one example question.
FOLLOW_KEY = [("When?", "When did you buy it?"),
              ("Where?", "Where did you buy it?"),
              ("Really? Why?", "Really? Why did you sell it?"),
              ("How much?", "How much was the ticket?"),
              ("How many?", "How many people were there?"),
              ("What year?", "What year was that?")]


# Station 3 answer ideas: one table copy (print 1-2). Same order as TOPICS. (sample answer, the number in words)
IDEAS = [
    [("I got my first cell phone in 2008.", "two thousand eight"),
     ("I started English class in 2025.", "twenty twenty-five"),
     ("2019. My son was born that year.", "twenty nineteen"),
     ("I think my grandmother was born in 1948.", "nineteen forty-eight")],
    [("It&rsquo;s about $4.", "four dollars"),
     ("A haircut is about $25.", "twenty-five dollars"),
     ("I bought a TV. It was $350.", "three hundred fifty dollars"),
     ("A bus ride is less than $2. It&rsquo;s cheap.", "two dollars")],
    [("My work day ends at 3:00.", "three o&rsquo;clock"),
     ("I can speak 2 languages.", "two"),
     ("It takes about 20 minutes.", "twenty"),
     ("I sleep about 6 hours.", "six")],
    [("Yes, I have. I bought a car for $4,000.", "four thousand dollars"),
     ("Yes, I have. I sold a sofa for $80.", "eighty dollars"),
     ("No, I haven&rsquo;t. / Yes! I won $50.", "fifty dollars"),
     ("Yes, I have. I paid $60 for a T-shirt!", "sixty dollars")],
    [("I&rsquo;ve already bought boots. They cost $70.", "seventy dollars"),
     ("I&rsquo;ve just bought groceries. They were $85.", "eighty-five dollars"),
     ("I&rsquo;ve already worked 30 hours.", "thirty"),
     ("No, not yet. I have 4 bills.", "four")],
    [("In many countries, 7 is a lucky number.", "seven"),
     ("About 2,000,000 people live there.", "two million"),
     ("My grandfather is 92.", "ninety-two"),
     ("How many brothers and sisters do you have? I have 3.", "three")],
]

IDEAS_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif; color: #000; background: #fff; font-size: 16px; line-height: 1.3; }
  .page { width: 8.5in; height: 11in; padding: 0.45in 0.5in; display: flex; flex-direction: column; overflow: hidden; }
  @media screen { body { background: #e6e6e6; padding: 24px 0; } .page { background: #fff; margin: 0 auto; box-shadow: 0 1px 4px rgba(0,0,0,0.25); } }
  @media print { @page { size: letter portrait; margin: 0; } }
  .top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
  .top h1 { font-size: 26px; }
  .top span { font-size: 13px; }
  .lead { font-size: 16px; margin-bottom: 8px; }
  table.ideas { width: 100%; border-collapse: collapse; table-layout: fixed; flex: 1; }
  table.ideas td { border: 1.5px solid #000; padding: 6px 7px; vertical-align: top; }
  table.ideas td.die { width: 12%; text-align: center; vertical-align: middle; background: #f2f2f2; font-size: 40px; line-height: 1; }
  table.ideas td.die span { display: block; font-size: 12px; font-weight: bold; margin-top: 4px; line-height: 1.2; }
  .q { font-size: 12.5px; color: #444; margin-bottom: 4px; }
  .a { font-size: 15px; font-weight: bold; }
  .w { font-size: 14px; font-style: italic; margin-top: 3px; }
  .foot { font-size: 14px; margin-top: 8px; border: 1.5px dashed #000; padding: 5px 10px; }
"""


def game_ideas():
    rows = ""
    for i, ((name, qs), ideas) in enumerate(zip(TOPICS, IDEAS)):
        cells = "".join(f'<td><div class="q">{q}</div><div class="a">{a}</div><div class="w">({w})</div></td>'
                        for q, (a, w) in zip(qs, ideas))
        rows += f'<tr><td class="die">{DIE[i]}<span>{name}</span></td>{cells}</tr>'
    body = f"""<section class="page">
  <div class="top"><h1>Roll &amp; Talk: answer ideas</h1><span>Station 3 &middot; leave this on the table</span></div>
  <p class="lead">Stuck? Look here for <b>one</b> idea. <b>Your answer can be different!</b> Use <b>your own</b> numbers. The words in (&nbsp;) show how to <b>say</b> the number.</p>
  <table class="ideas">{rows}</table>
  <div class="foot"><b>Remember:</b> no <b>and</b> inside a number &middot; no <b>-s</b>: two hundred, not <s>hundreds</s> &middot; 1998 = nineteen ninety-eight &middot; 13 = thir<b>TEEN</b>, 30 = <b>THIR</b>ty</div>
</section>"""
    return L.doc("Week 13 Station 3: Roll & Talk Answer Ideas", IDEAS_CSS, body)


def game(p, key):
    page5 = f"""  <div class="task">
    <h2>How to play</h2>
    <ol class="items play" style="list-style:none;">
      <li><b class="n">1.</b> <b>Roll the die.</b> Find that row on page 7. Pick a question. Put an <b>&#10007;</b> on it.</li>
      <li><b class="n">2.</b> Ask the person on your <b>left</b>. They answer with a <b>full sentence</b> and a <b>number</b>.</li>
      <li><b class="n">3.</b> Someone at the table asks <b>one more question</b>. Use the follow-up words below.</li>
      <li><b class="n">4.</b> The group checks: <b>was the number right?</b> Yes = 1 point ( <b>|</b> ). Good follow-up question = 1 point. <b>Not sure?</b> Ask a teacher.</li>
      <li><b class="n">5.</b> Now the person who answered rolls. All 4 questions in a row have an &#10007;? Pick any question.</li>
    </ol>
  </div>
  <div class="task">
    <h2>Follow-up words</h2>
    <div class="follow">{"".join(f"<span>{f}</span>" for f in FOLLOW)}</div>
  </div>
  <div class="task">
    <h2>Number help</h2>
    <div class="numhelp">
      <div><b>Years</b><br>1998 = nineteen ninety-eight<br>2011 = twenty eleven <i>or</i> two thousand eleven</div>
      <div><b>13 or 30?</b><br>thir<b>TEEN</b> (long, strong at the end)<br><b>THIR</b>ty (strong at the start)</div>
      <div><b>Money</b><br>$45 = forty-five dollars<br>$1,200 = one thousand two hundred dollars</div>
      <div><b>Big numbers</b><br>25,000 = twenty-five thousand<br>No <b>and</b>. No <b>-s</b>: two hundred, not <s>hundreds</s></div>
    </div>
  </div>
  {L.SCORE}
  <div class="tip"><b>Example:</b> &#9858; &rarr; &ldquo;How long does it take you to get to class?&rdquo; &rarr; &ldquo;It takes about <b>twenty-five</b> minutes.&rdquo; &rarr; <i>Follow-up:</i> &ldquo;<b>How</b> do you get here?&rdquo;</div>
  <p class="pass bottom"><b>You can say &ldquo;Pass.&rdquo;</b> You never have to answer a question. You can make up a number, too!</p>"""
    rows = "".join(f'<tr><td class="die">{DIE[i]}<span>{name}</span></td>'
                   + "".join(f"<td>{q}</td>" for q in qs) + "</tr>"
                   for i, (name, qs) in enumerate(TOPICS))
    page6 = f"""  <p class="how"><b>Roll</b> &rarr; find your row &rarr; pick a question &rarr; <b>&#10007;</b> it. Answer with a <b>number</b>.</p>
  <table class="roll">{rows}</table>
  <div class="task guess">
    <h2>Follow-up question key</h2>
    <p class="how">After the answer, ask <b>one more question</b>. Start with a question word:</p>
    <div class="fukey">{"".join(f"<div><b>{w}</b><span>{ex}</span></div>" for w, ex in FOLLOW_KEY)}</div>
  </div>"""
    sub = "Roll &amp; Talk &middot; with your group &middot; no writing!"
    return (L.page("g3", "STATION 3: GAME", sub, 6, page5, key)
            + L.page("g3", "STATION 3: GAME", sub, 7, page6, key))


G_CSS = """
  .wkey { margin-bottom: 8px; }
  table.respond { width: 100%; border-collapse: collapse; }
  table.respond th { font-size: 14px; border: 1.5px solid #000; padding: 3px 8px; text-align: left; }
  table.respond td { border: 1.5px solid #000; padding: 4px 8px; font-size: 16px; line-height: 1.45; }
  table.respond td.n { width: 5%; text-align: center; font-weight: bold; }
  .bingo-wrap { display: flex; gap: 16px; align-items: flex-start; }
  .bingo { display: grid; grid-template-columns: repeat(3, 1.05in); grid-auto-rows: 0.72in; border: 2.5px solid #000; flex: none; }
  .bingo div { border: 1.5px solid #000; }
  .bingo-wrap .bank { text-align: center; line-height: 1.8; font-size: 17px; }
  table.shop { width: 100%; border-collapse: collapse; }
  table.shop th { font-size: 14px; border: 1.5px solid #000; padding: 3px 8px; }
  table.shop td { border: 1.5px solid #000; padding: 2px 8px; height: 32px; font-size: 16px; }
  table.shop td.n { width: 5%; text-align: center; font-weight: bold; }
  .rw table.pick.tall td { height: 50px; font-size: 15px; }
  .textbox.dlg { line-height: 1.95; font-size: 16px; padding: 6px 14px; border-radius: 12px; }
  .textbox.dlg .hint { font-size: 13px; font-style: italic; }
  .blank.xl { min-width: 5.6in; }
  .cashier { font-size: 14px; margin-top: 6px; border: 1.5px dashed #000; padding: 4px 10px; }
  .wkey div { font-size: 15px; line-height: 1.3; }
  .wq { margin-bottom: 9px; }
  .wq .q { font-size: 19px; font-weight: bold; }
  .wq .q b.n { display: inline-block; width: 1.4em; }
  .wq .model, .wq .alt { font-size: 15px; font-style: italic; padding-left: 1.6em; }
  .wq .alt { font-size: 14px; color: #333; }
  .wq .line { height: 32px; margin-left: 1.6em; }
  .star { font-size: 15px; border: 1.5px dashed #000; padding: 5px 10px; margin-top: 8px; }
  .numgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; font-size: 17px; }
  .blank.wide { min-width: 3.3in; }
  .models { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; }
  .models div { border: 1.5px dashed #000; padding: 6px 10px; font-size: 16px; line-height: 1.4; }
  .usebox { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px 14px; border: 1.5px solid #000; padding: 6px 12px; font-size: 16px; margin-bottom: 6px; }
  .usebox div { white-space: nowrap; }
  .usebox .uh { grid-column: 1 / -1; font-weight: bold; }
  .usebox .uw { grid-column: 1 / -1; font-size: 14px; font-style: italic; }
  .wu3 .line { height: 34px; }
  .wu-tight li { margin-bottom: 6px !important; font-size: 17px !important; }
  .follow { display: flex; gap: 8px; flex-wrap: wrap; }
  .follow span { border: 2px solid #000; border-radius: 18px; padding: 4px 14px; font-size: 18px; font-weight: bold; }
  .numhelp { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .numhelp div { border: 1.5px solid #000; padding: 6px 10px; font-size: 16px; line-height: 1.45; }
  .g3 .qscore { margin-top: 4px; }
  table.roll { width: 100%; border-collapse: collapse; table-layout: fixed; margin-bottom: 12px; }
  table.roll td { border: 1.5px solid #000; padding: 6px 7px; font-size: 15px; line-height: 1.25; vertical-align: top; height: 1.12in; font-weight: bold; }
  table.roll td.die { width: 14%; text-align: center; vertical-align: middle; background: #f2f2f2; font-weight: normal; }
  table.roll td.die { font-size: 44px; line-height: 1; }
  table.roll td.die span { display: block; font-size: 13px; font-weight: bold; margin-top: 4px; line-height: 1.2; }
  .guess { border: 2px dashed #000; padding: 8px 12px; margin-top: auto; }
  .guess h2 { font-size: 20px; }
  .fukey { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 14px; }
  .fukey div { font-size: 16px; line-height: 1.3; }
  .fukey b { display: block; font-size: 18px; }
  .fukey span { font-style: italic; }
"""


TF = [("You can return the lamp marked FS.", "F"),
      ("With no receipt, you get your money back in cash.", "F"),
      ("The store is open on Sundays.", "N"),
      ("A refund to a card can take 5&ndash;7 business days.", "T"),
      ("The store charged tax on the jacket.", "F"),
      ("You can exchange clothes for a new size for 60 days.", "T")]
FAMILY = [("Ana", "towels", "Refund", "Wrong color, has the receipt. 24 days is less than 30."),
          ("Marco", "lamp", "No", "FS = final sale. No returns or exchanges."),
          ("Bia", "headphones", "No", "Electronics: 14 days. Nov. 14 to Dec. 8 is 24 days."),
          ("Leo", "jacket", "Exchange", "Too big. Clothes: new size for 60 days.")]


def real_world(p, key):
    tf = "".join(f'<tr><td>{i}. {s}</td>' + "".join(f'<td class="c">{p.cb(a == x)}</td>' for x in "TFN") + "</tr>"
                 for i, (s, a) in enumerate(TF, 1))
    page8 = f"""  <p class="how"><b>On the table:</b> 2 color pages. Start with <b>page 1</b> (the receipt and the return policy). Read it <b>together</b>. Check answers with your group. <b>&#9733;</b> = challenge.</p>
  <div class="task">
    <h2>A. Find it</h2>
    <ol class="items">
      <li><b class="n">1.</b> When did the Silva family shop? {p.b("November 14, 2026")}</li>
      <li><b class="n">2.</b> How did they pay? {p.b("debit card")}</li>
      <li><b class="n">3.</b> How many days do you have for most returns? {p.b("30 days", "short")}</li>
      <li><b class="n">4.</b> What does <b>FS</b> mean? {p.b("final sale")}</li>
    </ol>
  </div>
  <div class="task">
    <h2>B. True, false, or not on the page?</h2>
    <p class="how">Check <b>&#10003;</b> one box. If it&rsquo;s not on the page, you <b>can&rsquo;t know</b>.</p>
    <table class="tf"><tr><th></th><th>True</th><th>False</th><th>Not on the page</th></tr>{tf}</table>
  </div>
  <div class="task">
    <h2>C. What will happen?</h2>
    <p class="how">Find the rule in the return policy. Finish the sentence.</p>
    <ol class="items">
      <li><b class="n">1.</b> If you return the blender on Dec. 10 with the receipt, you will get {p.b("a full refund", "long")}.</li>
      <li><b class="n">2.</b> If you don&rsquo;t have a receipt, you will get {p.b("store credit (a gift card)", "long")}.</li>
      <li><b class="n">3.</b> If you paid with cash, you will get {p.b("cash back", "long")}.</li>
      <li><b class="n">4.</b> <b>&#9733;</b> You return <b>opened</b> headphones on Nov. 20. How much is the fee?{p.ln("15% of $49.99 = $7.50 (restocking fee)")}</li>
    </ol>
  </div>
  <p class="how bottom"><b>Talk:</b> Have you ever returned something? Was it easy or hard?</p>"""
    rows = "".join(f'<tr><td class="t">{n} &middot; {it}</td><td class="c">Refund / Exchange / No</td>{p.td(w) if key else "<td></td>"}</tr>'
                   .replace("Refund / Exchange / No", (" / ".join(p.circ(x, x == a) for x in ("Refund", "Exchange", "No")))) for n, it, a, w in FAMILY)
    page9 = f"""  <p class="how">Now look at <b>page 2</b> on the table: <b>the Silva family</b>. Today is <b>Tuesday, December 8</b>.</p>
  <div class="task">
    <h2>D. Can they return it?</h2>
    <p class="how">Read about each person. Circle <b>Refund</b>, <b>Exchange</b>, or <b>No</b>. Then write why. Check the <b>days</b> and the <b>rules</b>.</p>
    <table class="pick tall">
      <tr><th style="width:24%;">Person &middot; item</th><th style="width:34%;">Circle one</th><th>Why?</th></tr>
      {rows}
    </table>
  </div>
  <div class="task">
    <h2>E. At the returns desk: act it out</h2>
    <p class="how"><b>Round 1:</b> be <b>Ana</b> or <b>Leo</b>. <b>A</b> = the cashier. <b>B</b> = a Silva. Fill in <b>your</b> lines from the receipt and the policy. Act it out. Then <b>switch</b>.<br><b>&#9733; Round 2:</b> be <b>Marco</b> or <b>Bia</b>. The answer is <b>no</b>. Cashier: say it nicely!</p>
    <div class="textbox dlg">
      <b>A:</b> Hi! How can I help you today?<br>
      <b>B:</b> Hi. I want to {p.b("return", "short")} my {p.b("towels", "short")}. <span class="hint">(return / exchange)</span><br>
      <b>A:</b> Sure. When did you buy it?<br>
      <b>B:</b> I bought it {p.b("24", "short")} days ago. <span class="hint">(count the days on page 2)</span><br>
      <b>A:</b> OK. What&rsquo;s the problem?<br>
      <b>B:</b> {p.b("They&rsquo;re the wrong color.", "long")}<br>
      <b>A:</b> Do you have your receipt?&emsp;<b>B:</b> {p.b("Yes, here it is.", "long")}<br>
      <b>A:</b> Let me see&hellip; it was {p.b("$25.98", "short")}.<br>
      <b>A:</b> {p.b("I can give you a full refund.", "long")} <span class="hint">(use the policy)</span><br>
      <b>B:</b> {p.b("When will I get my money back?", "long")}<br>
      <b>A:</b> {p.b("You paid with a debit card, so it goes back to your card in 5 to 7 business days.", "xl")}<br>
      <b>B:</b> Great. Thank you for your help!&emsp;<b>A:</b> You&rsquo;re welcome. Have a nice day!
    </div>
    <div class="cashier"><b>Cashier phrases:</b> Let me check the policy. &middot; I&rsquo;m sorry, but&hellip; &middot; You can&hellip; &middot; It goes back to your card in&hellip; &middot; Here is your receipt.</div>
  </div>"""
    sub = "with your group"
    return L.page("rw", "STATION 4: REAL WORLD", sub, 8, page8, key) + L.page("rw", "STATION 4: REAL WORLD", sub, 9, page9, key)


def packet(key):
    p = L.P(key)
    body = (writing_warmup(p, key) + warmup(p, key) + speak(p, key) + game(p, key) + real_world(p, key)
            + L.verb_charts(10, BUY, "he", SELL, "they", key))
    return L.doc("Week 13 Tuesday Stations Packet" + (" (Answer Key)" if key else ""), L.packet_css(key) + L.NO_COVER_CSS + G_CSS, body)


DOC_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif; color: #1b1b1b; background: #fff;
         font-size: 17px; line-height: 1.4; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* Table copy for the REAL WORLD station: print in color, 2 copies. Made-up store, family, and card number. */
  .page { width: 8.5in; height: 11in; padding: 0.45in 0.55in; display: flex; flex-direction: column; overflow: hidden;
          page-break-after: always; break-after: page; }
  @media screen { body { background: #e6e6e6; padding: 24px 0; } .page { background: #fff; margin: 0 auto 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.25); } }
  @media print { @page { size: letter portrait; margin: 0; } }
  .station { font-size: 13px; color: #555; text-align: right; margin-bottom: 8px; }
  .row { display: flex; gap: 18px; align-items: flex-start; }
  .receipt { width: 3.3in; flex: none; background: #fbfbf7; border: 1px solid #ccc; box-shadow: 2px 3px 0 #ddd;
             font-family: "Courier New", Courier, monospace; font-size: 14.5px; line-height: 1.45; padding: 14px 16px; }
  .receipt .c { text-align: center; }
  .receipt .store { font-family: "Atkinson Hyperlegible", Arial, sans-serif; font-size: 22px; font-weight: bold; color: #0f5e75; }
  .receipt hr { border: none; border-top: 1.5px dashed #888; margin: 6px 0; }
  .receipt table { width: 100%; border-collapse: collapse; }
  .receipt td { padding: 1px 0; vertical-align: top; }
  .receipt td.r { text-align: right; white-space: nowrap; }
  .receipt .tot td { font-weight: bold; font-size: 16px; }
  .policy { flex: 1; border: 2px solid #0f5e75; border-radius: 8px; overflow: hidden; }
  .policy h1 { background: #0f5e75; color: #fff; font-size: 22px; padding: 8px 14px; }
  .policy ul { padding: 8px 14px 8px 30px; font-size: 16px; }
  .policy li { margin-bottom: 7px; }
  .policy .warn { background: #fdecea; border-left: 5px solid #c0392b; padding: 4px 8px; margin-left: -16px; list-style: none; }
  .h { font-size: 30px; font-weight: bold; color: #0f5e75; margin-bottom: 4px; }
  .person { display: flex; gap: 14px; border: 2px solid #cfe2e8; border-radius: 10px; padding: 12px 16px; margin-bottom: 12px; }
  .avatar { width: 58px; height: 58px; border-radius: 50%; flex: none; display: grid; place-items: center; color: #fff; font-size: 26px; font-weight: bold; }
  .person h2 { font-size: 21px; margin-bottom: 2px; }
  .bubble { background: #eef6f8; border-radius: 14px; padding: 8px 12px; font-size: 17px; }
  .words-box { margin-top: 22px; border: 2px dashed #0f5e75; border-radius: 10px; padding: 12px 18px; }
  .words-box h2 { font-size: 21px; color: #0f5e75; margin-bottom: 6px; }
  .wg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 22px; font-size: 17px; }
  .cal { margin-top: auto; border: 2px dashed #0f5e75; border-radius: 8px; padding: 8px 14px; font-size: 16px; }
"""


def documents():
    sheet1 = """<section class="page">
  <div class="station">Station 4: REAL WORLD &middot; Page 1 of 2 &middot; Leave this on the table</div>
  <div class="row">
    <div class="receipt">
      <div class="c"><div class="store">Bright Home</div>Home &middot; Kitchen &middot; Clothing<br>200 River Road</div>
      <hr>
      <div>Date: 11/14/2026 &nbsp; 3:42 PM<br>Customer: SILVA</div>
      <hr>
      <table>
        <tr><td>BLENDER</td><td class="r">39.99 T</td></tr>
        <tr><td>BATH TOWELS 2 @ 12.99</td><td class="r">25.98 T</td></tr>
        <tr><td>WINTER JACKET (M)</td><td class="r">59.99</td></tr>
        <tr><td>TABLE LAMP &nbsp;**FS**</td><td class="r">19.99 T</td></tr>
        <tr><td>HEADPHONES</td><td class="r">49.99 T</td></tr>
      </table>
      <hr>
      <table>
        <tr><td>SUBTOTAL</td><td class="r">195.94</td></tr>
        <tr><td>MA SALES TAX 6.25%</td><td class="r">8.50</td></tr>
        <tr class="tot"><td>TOTAL</td><td class="r">$204.44</td></tr>
      </table>
      <hr>
      <div>DEBIT CARD **** 4417<br>APPROVED</div>
      <hr>
      <div class="c">T = taxed &nbsp; FS = FINAL SALE<br>KEEP THIS RECEIPT<br>Thank you!</div>
    </div>
    <div class="policy">
      <h1>Return Policy</h1>
      <ul>
        <li><b>Most items:</b> return in <b>30 days</b> with your receipt for a <b>full refund</b>.</li>
        <li><b>No receipt?</b> You get <b>store credit</b> (a gift card). You must show a photo ID.</li>
        <li><b>Clothing:</b> exchange for a new size or color for <b>60 days</b> with your receipt.</li>
        <li><b>Electronics:</b> return in <b>14 days</b> in the box. <b>Opened</b> electronics: <b>15% restocking fee</b>.</li>
        <li class="warn"><b>Final sale (FS):</b> no returns. No exchanges.</li>
        <li><b>How you get your money:</b> card payments go back to your card in <b>5&ndash;7 business days</b>. Cash payments get cash.</li>
      </ul>
    </div>
  </div>
  <div class="words-box">
    <h2>Useful words at the returns desk</h2>
    <div class="wg">
      <div><b>refund</b> = you get your money back</div>
      <div><b>exchange</b> = you trade it for a different one</div>
      <div><b>store credit</b> = a gift card for this store</div>
      <div><b>restocking fee</b> = money you pay to return an opened item</div>
      <div><b>final sale</b> = you can&rsquo;t return it</div>
      <div><b>receipt</b> = the paper that shows what you paid</div>
    </div>
  </div>
</section>"""
    people = [
        ("A", "#c0392b", "Ana Silva", "These towels are the wrong color. I have the receipt. I just want my money back."),
        ("M", "#1f6fb2", "Marco Silva", "The lamp is too small for my desk. Can I return it?"),
        ("B", "#7d3c98", "Bia Silva", "I opened the headphones and used them. They work, but I don&rsquo;t like them."),
        ("L", "#2e7d32", "Leo Silva", "The jacket is too big. I want the same jacket in a small. I have the receipt."),
    ]
    cards = "".join(f'<div class="person"><div class="avatar" style="background:{c};">{i}</div><div><h2>{n}</h2>'
                    f'<div class="bubble">&ldquo;{q}&rdquo;</div></div></div>' for i, c, n, q in people)
    sheet2 = f"""<section class="page">
  <div class="station">Station 4: REAL WORLD &middot; Page 2 of 2 &middot; Leave this on the table</div>
  <div class="h">The Silva family</div>
  <p style="margin-bottom:12px;">Today is <b>Tuesday, December 8</b>. The Silva family goes back to Bright Home with their receipt from November 14. Everybody wants something different.</p>
  {cards}
  <div class="cal"><b>Count the days:</b> November 14 &rarr; November 30 = 16 days. November 30 &rarr; December 8 = 8 more days. <b>Total: 24 days.</b></div>
</section>"""
    return L.doc("Week 13 Tuesday Real World: Receipt and Return Policy", DOC_CSS, sheet1 + sheet2)


def self_check():
    why = {1: "FS = final sale. No returns.", 2: "No receipt = store credit (a gift card).",
           3: "The page doesn&rsquo;t say the store hours.", 4: "Card payments: 5&ndash;7 business days.",
           5: "No <b>T</b> next to the jacket. (MA doesn&rsquo;t tax clothes under $175.)", 6: "Clothing: 60 days with a receipt."}
    word = {"T": "True", "F": "False", "N": "Not on the page"}
    tf = "".join(f'<tr><td class="n">{i}</td><td class="a">{word[a]}</td><td class="why">{why[i]}</td></tr>'
                 for i, (_, a) in enumerate(TF, 1))
    body = f"""<h2>A. Find it</h2>
    <table>
      <tr><td class="n">1</td><td class="a">November 14, 2026</td><td class="why">11/14/2026</td></tr>
      <tr><td class="n">2</td><td class="a">debit card</td><td class="why"></td></tr>
      <tr><td class="n">3</td><td class="a">30 days</td><td class="why"></td></tr>
      <tr><td class="n">4</td><td class="a">final sale</td><td class="why"></td></tr>
    </table>
    <h2>B. True, false, or not on the page?</h2>
    <table>{tf}</table>
    <h2>C. What will happen?</h2>
    <table>
      <tr><td class="n">1</td><td class="a">a full refund</td><td class="why">Dec. 10 is 26 days. Less than 30.</td></tr>
      <tr><td class="n">2</td><td class="a">store credit</td><td class="why">a gift card</td></tr>
      <tr><td class="n">3</td><td class="a">cash</td><td class="why"></td></tr>
      <tr><td class="n">4&#9733;</td><td class="a">$7.50</td><td class="why">15% of $49.99 = $7.4985 &asymp; $7.50</td></tr>
    </table>
    <div class="tip"><b>Different answer?</b> Find the rule in the policy together. <b>Part D hint:</b> count the days, and look for <b>FS</b> on the receipt.</div>"""
    return L.self_check_doc("Week 13 Station 4 Self-Check", body, page_ref="packet page 8")


def leader_guide():
    words = "".join(f'<tr><td class="n">{i + 1}</td><td>{PAIRS[i][2]}</td><td class="n">{i + 5}</td><td>{PAIRS[i + 4][2]}</td></tr>' for i in range(4))
    shop = "".join(f"<li>{it} &mdash; <b>${pr}</b></li>" for it, pr in SHOP)
    top = L.leader_top(13, "12/8/26", STATIONS, [
        "<b>This week:</b> <b>numbers practice</b> after Thursday&rsquo;s numbers lesson (numbers in words, big numbers with commas, 13 / 30, years), with money words. The game also mixes in <i>have you ever</i> and <i>just / already / yet</i>. Quiz verbs: <b>buy, sell</b>. Week 13 Quiz (review of weeks 7&ndash;8) opens Thu 12/10, due Tue 12/15. Week 12 Quiz is due today.",
        "<b>Before class:</b> print the packet double-sided (no cover page now; tell groups their station order out loud or on the board). Print the 2 color pages (2 copies) and the self-check card. <b>Station 3 table:</b> 1&ndash;2 dice and 1&ndash;2 copies of the answer-ideas page.",
        "<b>6:00&ndash;6:10, everyone:</b> Writing warm-up (packet page 1) at their seats. Volunteer arrives and settles in. Walk around, read starred answers, and have them <b>say the numbers out loud</b>. Then groups go to their first station.",
        "<b>Floating:</b> start each block at <b>Station 4</b> (show the receipt: <b>T</b> and <b>FS</b>; do Part B #1 together). Then Station 3, then Station 1.",
        "<b>Moves:</b> 3-minute warning, then move. <b>Finished early</b> anywhere &rarr; verb charts (page 10).",
    ], times=("6:10&ndash;6:33", "6:35&ndash;6:58", "7:00&ndash;7:23", "7:25&ndash;7:48"))
    page1 = f"""<section class="page">
  {top}
  <div class="header-row" style="margin-top:6px;"><h1>Leading Station 2: SPEAK (B/V + i/ee)</h1><span class="tag">Packet pages 4&ndash;5</span></div>
  <p>A review of Weeks 8, 10, and 12 with <b>new activities</b> so it doesn&rsquo;t feel the same. Same cues: <b>lips / teeth</b> for B/V, <b>relaxed / smile</b> for i/ee. Part D adds <b>13 / 30</b> from last week&rsquo;s numbers lesson (thir<b>TEEN</b> / <b>THIR</b>ty).</p>
  <table class="timeline">
    <tr><td>3 min</td><td><b>Warm up.</b> <i>very cheap / berry chip</i>. Exaggerate both.</td></tr>
    <tr><td>4 min</td><td><b>A. Listen and circle.</b> Say each word twice, naturally. Then check.</td></tr>
    <tr><td>5 min</td><td><b>B. Say it, they answer.</b> Go around the group: the person on the speaker&rsquo;s right answers, then picks the next sentence. Model #1 both ways first. If the reply doesn&rsquo;t match, the speaker tries again, slowly.</td></tr>
    <tr><td>5 min</td><td><b>C. Bingo.</b> Call the 12 words in any order (tick them off). Winner reads their line back.</td></tr>
    <tr><td>5 min</td><td><b>D. Shopping list.</b> Read each line twice. Check prices, then add up together.</td></tr>
    <tr><td>3 min</td><td><b>E. Tongue twisters.</b> End on a laugh.</td></tr>
  </table>
  <div class="cols">
    <div>
      <h2>A. Say these words</h2>
      <table class="script">{words}</table>
      <h2>D. Read this list (total $159)</h2>
      <ol class="key">{shop}</ol>
    </div>
    <div>
      <h2>When they say it wrong</h2>
      <ul class="dots">
        <li>Point: lips or teeth? Smile or relax?</li>
        <li>Fix <b>one word</b>, then move on.</li>
        <li>Bingo winner: check each of their 3 words.</li>
      </ul>
      <div class="recast">Learner: &ldquo;I bought a <u>bery</u> <u>chip</u> coat.&rdquo;<br>You: &ldquo;A <b>v</b>ery ch<b>ee</b>p coat? Nice! Where?&rdquo;</div>
    </div>
  </div>
</section>"""
    page2 = f"""<section class="page">
  <div class="header-row"><h1>Answer Keys</h1><span class="tag">Week 13 &middot; Tue 12/8/26 &middot; full key: packet-key PDF</span></div>
  <div class="box">
    <h2>Page 1: WRITING WARM-UP &middot; Station 1: PRACTICE (pages 2&ndash;3)</h2>
    <div class="cols">
      <div>
        <p><b>Page 1 warm-up:</b> answers vary. Check the numbers and V2 after a past time (<i>bought, started, was</i>). Have them read one answer aloud.</p>
        <p><b>1. Numbers:</b> a twenty eleven / two thousand eleven &middot; b nineteen eighty-seven &middot; c two thousand five hundred &middot; d eighteen thousand forty &middot; e one thousand two hundred fifty dollars &middot; f three hundred dollars (no <i>-s</i>)</p>
        <p><b>2. Money words:</b> 1 exchange &middot; 2 refund &middot; 3 withdraw &middot; 4 deposit &middot; 5 charged &middot; 6 dispute</p>
      </div>
      <div>
        <p><b>3. Forms:</b> buy, buys, buying, bought, bought &middot; sell, sells, selling, sold, sold. <b>Right form:</b> 1 sells &middot; 2 sell &middot; 3 sold &middot; 4 bought</p>
        <p><b>4. Good buy / bad buy (page 3):</b> answers vary. Check: a price, a year, V2 (<i>bought, was</i>). Read the starred sentence.</p>
      </div>
    </div>
  </div>
  <div class="box">
    <h2>Station 2: SPEAK (pages 4&ndash;5)</h2>
    <p><b>A:</b> {" &middot; ".join(f"{i + 1} {c}" for i, (_, _, c) in enumerate(PAIRS))} &middot; <b>B, C, E:</b> answers vary. &middot; <b>D:</b> {" &middot; ".join(f"{it} ${pr}" for it, pr in SHOP)} &middot; total $159</p>
  </div>
  <div class="box">
    <h2>Station 3: GAME, Roll &amp; Talk (pages 6&ndash;7)</h2>
    <p>Pure conversation, no writing. Roll one die &rarr; that row on page 7 &rarr; pick a question. Every answer needs a <b>number</b>; someone asks one follow-up. The group gives the points. Learners can make up a number or say &ldquo;Pass.&rdquo; Rows: &#9856; years + dates &middot; &#9857; prices &middot; &#9858; time + how many &middot; &#9859; have you ever &middot; &#9860; just / already / yet &middot; &#9861; big numbers + fun. The bottom of page 7 has a follow-up question key: point to it when a learner gets stuck on step 3.</p>
    <p><b>Listen for:</b> years (<i>nineteen ninety-eight</i>, not <s>one thousand nine hundred&hellip;</s>) &middot; 13 / 30 stress &middot; <s>hundreds</s> / <s>thousands</s> &middot; <i>Have you ever <s>buy</s> &rarr; bought</i> &middot; <i>I&rsquo;ve already <s>buy</s> &rarr; bought</i>. Recast, don&rsquo;t stop the game.</p>
  </div>
  <div class="box">
    <h2>Station 4: REAL WORLD, Receipt + return policy (pages 8&ndash;9 + 2 color pages)</h2>
    <p><b>A:</b> 1 Nov. 14, 2026 &middot; 2 debit card &middot; 3 30 days &middot; 4 final sale</p>
    <p><b>B:</b> 1 False &middot; 2 False (store credit) &middot; 3 Not on the page &middot; 4 True &middot; 5 False (no T) &middot; 6 True</p>
    <p><b>C:</b> 1 a full refund (26 days) &middot; 2 store credit &middot; 3 cash &middot; &#9733;4 $7.50 (15% of $49.99)</p>
    <p><b>D:</b> {" &middot; ".join(f"<b>{n}</b> ({it}) &rarr; {a}: {w}" for n, it, a, w in FAMILY)}</p>
    <p><b>E:</b> answers vary; the cashier&rsquo;s lines must match the policy. Ana sample: towels &middot; 24 days &middot; wrong color &middot; receipt yes &middot; $25.98 &middot; full refund &middot; debit card, 5&ndash;7 business days. Leo: exchange for a small (clothing, 60 days), $59.99. Round 2: Marco (FS, no) and Bia (opened, after 14 days, no). Listen for the numbers: <i>twenty-four</i>, <i>twenty-five dollars</i>.</p>
    <p style="font-size:12px;">Store, family, and card number are made up. Tax: 6.25% on $135.95 of taxable items = $8.50; the jacket is clothing under $175, so no tax in MA. A self-check card for Parts A&ndash;C goes face-down on the table.</p>
  </div>
  <div class="box">
    <h2>FINISHED EARLY: verb charts (page 10)</h2>
    <p><b>Chart 1 (he + buy, helpers only):</b> Present: &mdash; / doesn&rsquo;t / Does &middot; Past: &mdash; / didn&rsquo;t / Did &middot; Future: will / won&rsquo;t / Will &middot; Pres. cont.: is / isn&rsquo;t / Is &middot; Past cont.: was / wasn&rsquo;t / Was &middot; Fut. cont.: will be / won&rsquo;t be / Will &hellip; be &middot; Pres. perfect: has / hasn&rsquo;t / Has</p>
    <p><b>Chart 2 (they + sell):</b> sell, sells, selling, sold, sold &middot; {" &middot; ".join(" / ".join(r) for r in L.conjugate("they", SELL))}</p>
  </div>
</section>"""
    return L.doc("Week 13 Tuesday Stations Leader Guide", L.LEADER_CSS, page1 + page2)


if __name__ == "__main__":
    outputs = {
        f"{STEM}-packet.html": (packet(False), 10),
        f"{STEM}-packet-key.html": (packet(True), 10),
        f"{STEM}-leader-guide.html": (leader_guide(), 2),
        f"{STEM}-real-world-document.html": (documents(), 2),
        f"{STEM}-real-world-self-check.html": (self_check(), 1),
        f"{STEM}-game-answer-ideas.html": (game_ideas(), 1),
    }
    for name, (html, pages) in outputs.items():
        (HERE / name).write_text(html)
        L.pdf(HERE / name, pages)
