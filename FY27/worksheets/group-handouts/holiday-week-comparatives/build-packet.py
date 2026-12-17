#!/usr/bin/env python3
"""Print-and-go packets for the two classes after the party (Thu 12/17 and Tue 12/22).

Run build-handouts.py first (and re-render the warm-up PDFs if they changed). Writes, next to this script:
  holiday-week-student-packet.pdf  8 pages = 4 sheets, print double-sided, one per student:
      sheet 1  Thu 12/17 warm-up (front + back)
      sheet 2  Best Buy (Thu) / Sell It! pitch planner (Tue, 2 per page, cut in half or share)
      sheet 3  Tue 12/22 warm-up (front + back)
      sheet 4  Shopping Challenge catalog / shopping list (Tue, plan B or extra time)
  holiday-week-teacher-print.pdf   print ONE copy, single-sided:
      Sell It! product cards (cut apart), Lotería boards x10 (cut in half),
      Lotería riddle cards (cut apart), Lotería teacher checklist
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
           + pages(HERE / "best-buy-sheet.pdf")
           + pages(HERE / "sell-it-cards.pdf", 2)
           + pages(WARM / "week15-day1-2026-12-22.pdf")
           + pages(HERE / "shopping-challenge.pdf"))
assert len(student) == 8, len(student)  # 4 double-sided sheets: every item must start on a front
save("holiday-week-student-packet.pdf", student)

save("holiday-week-teacher-print.pdf",
     pages(HERE / "sell-it-cards.pdf", 1)
     + pages(HERE / "loteria.pdf")
     + pages(HERE / "loteria-teacher-checklist.pdf"))
