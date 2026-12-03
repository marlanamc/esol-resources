#!/usr/bin/env python3
"""Week 12 review Kahoot: numbers + just/already/yet + -ed endings + present perfect vs V2 + timelines.

Writes numbers-review-kahoot.xlsx in Kahoot's spreadsheet-import layout
(header on row 8, questions from row 9; column A = question number).
In Kahoot: Create > new kahoot > Add question > Import spreadsheet.

    python3 build-review-kahoot.py      (needs openpyxl)
"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

HERE = Path(__file__).parent

# (question, correct answer, [wrong answers], seconds). The right answer's position rotates below.
QUESTIONS = [
    # Numbers
    ("Which number has the strong sound at the END?", "13 (thirTEEN)", ["30 (THIRty)"], 20),
    ("705 = ?", "seven hundred five", ["seven hundreds five", "seventy-five"], 20),
    ("How do you spell 40?", "forty", ["fourty"], 20),
    ("3,450,000 = ?", "three million four hundred fifty thousand",
     ["three millions four hundred fifty thousand", "three million forty-five thousand"], 30),
    ('"six hundred thousand five hundred" = ?', "600,500", ["600,000,500", "6,500"], 30),
    ("How many commas are in one billion (1,000,000,000)?", "3", ["2", "4"], 20),
    ("How do we say the year 2008?", "two thousand eight", ["twenty eight"], 20),
    ("We write May 22. We say…", "May twenty-second", ["May twenty-two", "May twentieth-two"], 20),
    ("The rent is $1,350. How do you write it on a check?", "One thousand three hundred fifty and 00/100",
     ["One thousand three hundred and fifty", "Thirteen fifty"], 30),
    # Just / already / yet
    ("It's 3 PM. She ate lunch at noon. She has ___ eaten lunch.", "already", ["yet"], 20),
    ("Kevin hasn't gone to bed ___.", "yet", ["already", "just"], 20),
    ("Which sentence is correct?", "Mandy has just bought the turkey.",
     ["Mandy just has bought the turkey.", "Mandy has bought just the turkey."], 30),
    ("Kevin hasn't ___ to bed yet.", "gone (V3)", ["went (V2)", "go (V1)"], 20),
    # -ed endings
    ("Which word has an extra clap?", "wanted", ["walked", "played"], 20),
    ("Which word does NOT get an extra clap?", "cooked", ["decided", "waited"], 20),
    ('"washed" ends in which sound?', "/t/", ["/d/", "/id/"], 20),
    ('Which team is "played" on?', "/d/", ["/t/", "/id/"], 20),
    # Present perfect vs past simple
    ("I ___ to Boston in 2019.", "moved", ["have moved"], 20),
    ("Have you ever ___ sushi?", "eaten", ["ate", "eat"], 20),
    ("Which time words go with have + V3?", "since 2020", ["yesterday", "last year"], 20),
    ('What is V3 of "go"?', "gone", ["went", "goed"], 20),
    ("___ you finish the homework last night?", "Did", ["Have"], 20),
    # Timelines: add the PNGs in kahoot-timelines/ to Q23-26 in the Kahoot editor (the import has no images)
    ("Look at the timeline: last night. Which sentence?", "I watched a movie last night.",
     ["I have watched a movie last night."], 30),
    ("Look at the timeline: since 2020, still true. Which sentence?", "She has worked here since 2020.",
     ["She works here since 2020.", "She worked here since 2020."], 30),
    ("Look at the timeline: 2 minutes ago. The bus has ___ left.", "just", ["yet"], 20),
    ("Look at the timeline: not done yet. Which sentence?", "I haven't paid the bill yet.",
     ["I have paid the bill yet.", "I haven't paid the bill already."], 30),
]

# Where the right answer goes (1-based), so it isn't always the same color in Kahoot.
POSITIONS = [2, 1, 2, 3, 2, 1, 2, 3, 1, 2, 3, 2, 1, 3, 1, 2, 3, 2, 3, 1, 2, 1, 2, 3, 1, 2]


def main():
    assert len(POSITIONS) == len(QUESTIONS)
    wb = Workbook()
    ws = wb.active
    ws.title = "Sheet1"
    ws["B2"] = "Week 12 Review: Numbers, Just/Already/Yet, -ed, Timelines"
    ws["B2"].font = Font(bold=True, size=14)
    ws["B4"] = "Kahoot spreadsheet import. In Kahoot: Add question > Import spreadsheet."
    headers = ["", "Question - max 120 characters", "Answer 1 - max 75 characters", "Answer 2 - max 75 characters",
               "Answer 3 - max 75 characters", "Answer 4 - max 75 characters",
               "Time limit (sec) – 5, 10, 20, 30, 60, 90, 120, or 240 secs", "Correct answer(s) - choose at least one"]
    for col, h in enumerate(headers, 1):
        c = ws.cell(row=8, column=col, value=h or None)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="46178F")
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for i, ((q, right, wrong, secs), pos) in enumerate(zip(QUESTIONS, POSITIONS), 1):
        assert len(q) <= 120, q
        answers = list(wrong)
        assert 1 <= pos <= len(answers) + 1, (q, pos)
        answers.insert(pos - 1, right)
        assert all(len(a) <= 75 for a in answers), q
        row = 8 + i
        ws.cell(row=row, column=1, value=i)
        ws.cell(row=row, column=2, value=q)
        for j, a in enumerate(answers):
            ws.cell(row=row, column=3 + j, value=a)
        ws.cell(row=row, column=7, value=secs)
        ws.cell(row=row, column=8, value=pos)
    for col, w in zip("ABCDEFGH", [5, 55, 38, 38, 38, 20, 16, 16]):
        ws.column_dimensions[col].width = w
    out = HERE / "numbers-review-kahoot.xlsx"
    wb.save(out)
    print(f"{out.name}: {len(QUESTIONS)} questions")


if __name__ == "__main__":
    main()
