# FY27 classroom materials

Where things live. Each HTML file has a matching PDF for printing when one has been made.

## Visual file library

In VS Code, choose **Terminal → Run Task → ESOL: Browse FY27 library**, then open
<http://localhost:4317>. You can also run `npm run library:fy27` from the project root.
Keep that terminal running while using the library.

The library shows large filenames, search, week and material filters, and PDF/HTML previews.
It reads the FY27 folder directly: click **Refresh files** after creating materials, or switch
away and return to the browser tab. Matching PDF and HTML filenames appear together.
It runs only on your computer and does not use the classroom database.

```
FY27/
├── placecards/              Name placecards and binder labels
├── reference-sheets/        Grammar Companion (the app reads this file, don't move it)
└── worksheets/
    ├── warmups/             Arrival warm-ups, one per class day (see warmups/README.md)
    │   ├── print/             2 copies per landscape sheet
    │   └── classroom/         1 portrait copy, for Google Classroom
    ├── stations/            Tuesday practice stations
    │   ├── kit/               Reusable station materials (station kit, if-dice game)
    │   └── weekNN/            One folder per week: packet, key, leader guide, reading, real-world doc
    ├── group-handouts/
    │   ├── phrase-banks/      Phrase bank + sentence starter worksheets
    │   ├── verb-chart/        Verb charts, pocket verb book, its key and slides
    │   ├── scavenger-hunts/   Hunts and their answer slides
    │   └── how-to-succeed-in-esol-3
    ├── readings/            Stand-alone readings
    ├── assessments/         Unit speaking assessments
    ├── unit-checklists/     Unit checklist builder (writes to output/pdf/)
    └── fact-sheets/         PROTECT Act sheets for students and staff (pictures in images/)
```

File names: `weekN-dayM-YYYY-MM-DD` for dated materials (Day 1 = Tuesday, Day 2 = Thursday).
New Tuesday stations go in a new `stations/weekNN/` folder (two-digit week number).
From Week 9 on, each `stations/weekNN/` has a `build-weekN-stations.py` that writes the packet, answer key, leader guide, and table handouts (HTML + PDF) from one source, using the shared `stations/stations_lib.py`. Edit the script, then run it with `python3`.
