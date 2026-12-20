# Winter Break To-Do (Dec 2026 – Jan 2027)

Things to tackle over break, before Week 16 starts in January.

## 1. Fix the verbs of the week (Weeks 16–36)

**What happened (Dec 20, 2026):** Week 15 became pure review ("Fall Review"). The class party already happened, and the Week 15 Quiz (`verb-quiz-8`) was removed. Week 15's verbs, **think + know**, moved to Week 16. Every later week moved back by one week to make room.

**What's still left:**
- [ ] **Decide the verb plan for January to June.** Options: keep the shift, give Week 16 four verbs, add think/know as review verbs, or drop them.
- [ ] **The last verb set fell off the end.** Before the shift, Week 36's extra quiz had **hit + lend**. Those two verbs are no longer taught anywhere. Week 36 now has begin/quit + steal/freeze + catch/fight.
- [ ] **Check the "use the verb" quiz sentences.** Each quiz has 2 of these, and they moved with their verbs. They were written to practice the grammar of a particular week. After the shift, some may practice grammar from one week off. Example: the second-conditional "win/fly" sentences are now in Week 23, not Week 22.
- [ ] **Hand-written lesson materials.** Worksheets, slides, or Kahoots for Weeks 16+ that name specific verbs need to match the new weeks.

Files: `src/data/verb-quiz-sets.ts` (which verbs each quiz has) and `src/content/quizzes/weekly-quiz-applications.ts` (the sentences). Run `npm run quizzes:build` after any change. Quiz numbers are fixed IDs that saved scores depend on, so never renumber quizzes. Change their verbs instead.

## 2. Make content for January to June

These items are on the course map but have nothing built yet. Students see them greyed out with "soon":

| Week | Planned, not built |
|---|---|
| W17 Comparing Housing Options | Compare Apartments Practice; Housing Description Writing |
| W18 Landlord Calls + Repair Requests | Phone English: Repair Request |
| W19 Housing Problems + Solutions | Housing Problem Scenario; Short Writing: "What happened?" |
| W20 Resume + Workplace Basics | Resume Language Practice |
| W21 Used to: Past Jobs and Routines | Work Schedule Practice |
| W22 Second Conditional + Catch-Up | Catch-Up Path; Missing Quiz Make-Up; Optional Review Games |
| W23 Enjoy Doing vs. Want to Do at Work | Workplace Rights Scenario Game; Short Writing: "At work, I have to..." |
| W24 Job Applications + Interviews | Interview Language Practice |
| W25 Career Progress + Skills | Speaking: "How long have you been...?" |
| W26 Past Perfect Continuous + Work Experience | Workplace Advocacy Scenarios; Short Writing: "I have worked..." / "I have been working..." |
| W29 Symptoms + Clinic Visits | Doctor Conversation Practice |
| W30 The Doctor Said + Catch-Up | Catch-Up Path; Missing Quiz Make-Up; Optional Review Games |
| W31 Third Conditional + Pharmacy | MyChart Message Practice |
| W32 Future Perfect + Wellness Goals | MyChart Follow-Up Practice |
| W34 All Four Conditionals + One Bad Week | Healthy Habits Scenario Game; Short Writing: "If I sleep better, I will..." |
| W35 Future Perfect Continuous + Year-End Progress | Speaking Game |
| W36 All the Tenses: A Year in Review | Post-Test Window; Final Reflection; Future Goals Writing; Practice Library Tour; End-of-Year Party |

- [ ] Choose what to build first. Housing (W16–19) comes first in January.
- [ ] Add your own items here.
