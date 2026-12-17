#!/usr/bin/env python3
"""Print-and-go packets for the two classes after the party (Thu 12/17 and Tue 12/22).

Run build-handouts.py first (and re-render the warm-up PDFs if they changed). Writes, next to this script:
  holiday-week-student-packet.pdf  6 pages = 3 sheets, print double-sided, one per student (all Thursday 12/17):
      sheet 1  Thu 12/17 warm-up (front + back)
      sheet 2  Class notes that follow the slides: comparatives / numbers
      sheet 3  Holiday Shopping Challenge: gift catalog / shopping list
  (Tuesday 12/22 is printed separately: the warm-up, best-buy-sheet.pdf, the Sell It! planner.)
  holiday-week-teacher-print.pdf   print ONE copy, single-sided:
      Sell It! product cards (cut apart), Riddle Bingo boards x16 (cut in half),
      Riddle Bingo riddle cards (cut apart), Riddle Bingo teacher checklist
"""
from pathlib import Path

from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).resolve().parent
WARM = HERE.parents[1] / "warmups/classroom"


def pages(path, *nums):
    r = PdfReader(str(path))
    return [r.pages[n - 1] for n in (nums or range(1, len(r.pages) + 1))]


def save(name, page_list):
    w = PdfWriter()
    for p in page_list:
        w.add_page(p)
    with open(HERE / name, "wb") as f:
        w.write(f)
    print(f"{name}: {len(page_list)} pages")


student = (pages(WARM / "week14-day2-2026-12-17.pdf")
           + pages(HERE / "class-notes-1217.pdf")
           + pages(HERE / "shopping-challenge.pdf"))
assert len(student) == 6, len(student)  # 3 double-sided sheets
save("holiday-week-student-packet.pdf", student)

save("holiday-week-teacher-print.pdf",
     pages(HERE / "sell-it-cards.pdf", 1)
     + pages(HERE / "riddle-bingo.pdf")
     + pages(HERE / "riddle-bingo-teacher-checklist.pdf"))
