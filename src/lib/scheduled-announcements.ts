import { getLearnerDayKey } from "@/lib/daily-habits";

/**
 * Dated homepage announcements, shown on /dashboard alongside the teacher's
 * class announcement. Keyed by program day (YYYY-MM-DD, America/New_York).
 * Each day has its own id, so dismissing today's message does not hide
 * tomorrow's. Markdown follows renderAnnouncementMarkdown (**bold**, *italic*).
 */
/** The packet on Google Classroom, for students who missed class on Tue Nov 24. */
const THANKSGIVING_PACKET_URL =
  "https://classroom.google.com/c/ODc4MTA5Mzc4NTU5/m/ODkyODk3NzcyNTQ3/details";
const MISSED_CLASS_FOOTNOTE = `Missed class on Tuesday? [Get the packet on Google Classroom](${THANKSGIVING_PACKET_URL})`;

/** The Winter Break Packet on Google Classroom, for students who missed the last class on Tue Dec 22. */
const WINTER_BREAK_PACKET_URL =
  "https://classroom.google.com/c/ODc4MTA5Mzc4NTU5/m/ODg0MDIyOTcwNDU3/details";
const WINTER_BREAK_FOOTNOTE = `Missed our last class? [Get the Winter Break Packet on Google Classroom](${WINTER_BREAK_PACKET_URL})`;
const CATCH_UP_DAY =
  "**Catch-up day:** Missed a day? Finish it today. All done? Write the bonus postcard to me in Georgia.";
/** Marlie's sign-off, on its own line at the end of each winter break message. */
const WINTER_BREAK_SIGN_OFF = "*See you on January 5! Marlie* 🍑";
function withSignOff(...paragraphs: string[]): string {
  return [...paragraphs, WINTER_BREAK_SIGN_OFF].join("\n\n");
}

export interface ScheduledAnnouncement {
  id: string;
  message: string;
  /** Optional small, muted line under the message (same markdown rules). */
  footnote?: string;
}

export const SCHEDULED_ANNOUNCEMENTS: Readonly<Record<string, ScheduledAnnouncement>> = {
  // FY27 Thanksgiving Writing Packet (Wed Nov 25 – Mon Nov 30, due Tue Dec 1).
  // Source: FY27/worksheets/group-handouts/week11-thanksgiving-writing-packet
  "2026-11-25": {
    id: "scheduled:thanksgiving-writing-day-1",
    message:
      "✏️ **Thanksgiving writing, Day 1:** “Getting Ready” — *just, already, yet*. Write 5 sentences.\n\n🦃 **No class tomorrow. Happy Thanksgiving!**",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  "2026-11-26": {
    id: "scheduled:thanksgiving-writing-day-2",
    message:
      "🦃 **Happy Thanksgiving! No class today.**\n\n✏️ **Thanksgiving writing, Day 2:** “Today Is Thanksgiving” — *right now + usually*. Write 5 sentences.",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  "2026-11-27": {
    id: "scheduled:thanksgiving-writing-day-3",
    message:
      "✏️ **Thanksgiving writing, Day 3:** “Yesterday” — *past simple*. What did you do on Thanksgiving? Write 5 sentences.",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  "2026-11-28": {
    id: "scheduled:thanksgiving-writing-day-4",
    message:
      "✏️ **Thanksgiving writing, Day 4:** “Holidays I Know” — *Have you ever…?* Write 5 sentences.",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  "2026-11-29": {
    id: "scheduled:thanksgiving-writing-day-5",
    message:
      "✏️ **Thanksgiving writing, Day 5:** “Advice for a Friend” — *can, should, must*. Write 5 sentences.",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  "2026-11-30": {
    id: "scheduled:thanksgiving-writing-day-6",
    message:
      "✏️ **Thanksgiving writing, Day 6 (last day!):** “Looking Ahead to December” — *If… will…* Write 5 sentences.\n\n📄 **Class is tomorrow. Bring your packet!**",
    footnote: MISSED_CLASS_FOOTNOTE,
  },
  // FY27 Winter Break Packet (Wed Dec 23 – Fri Jan 1, catch-up Sat Jan 2 – Mon Jan 4, due Tue Jan 5).
  // Source: FY27/worksheets/group-handouts/winter-break-packet
  // Each day opens with a greeting from Marlie, then the packet activity, then her sign-off.
  "2026-12-23": {
    id: "scheduled:winter-break-day-1",
    message: withSignOff(
      "🎉 **Happy winter break, class!** I’m so proud of you this fall. 💛",
      "**Today (Day 1):** “My Break Plans” — *will, won’t, if*. What will you do on your break? Write 5 sentences.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-24": {
    id: "scheduled:winter-break-day-2",
    message: withSignOff(
      "🎄 **Merry Christmas Eve, class!** I hope you have a cozy night with people you love. ✨🎁",
      "**Today (Day 2):** “Holidays Here and There” — *-er than, more … than*. Compare a holiday here and in your country. Write 5 sentences.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-25": {
    id: "scheduled:winter-break-day-3",
    message: withSignOff(
      "🎄 **Merry Christmas, class!** I hope your day is cozy and full of good food! 🍪",
      "**Today (Day 3):** “Mandy’s First Snow” — read the story 2 times. Then answer the questions.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-26": {
    id: "scheduled:winter-break-day-4",
    message: withSignOff(
      "🛍️ **Good morning, class!** The stores have big sales today. Look at your receipts! 🧾",
      "**Today (Day 4):** “Number Hunt” — read the receipt. Write the numbers in words.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-27": {
    id: "scheduled:winter-break-day-5",
    message: withSignOff(
      "☕ **Happy Sunday, class!** Kevin needs your help today. 📲",
      "**Today (Day 5):** “Fix Kevin’s Texts” — fix the 6 mistakes. Then text Kevin back.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-28": {
    id: "scheduled:winter-break-day-6",
    message: withSignOff(
      "👋 **Hi, class!** Today, talk to someone in English. You can do it! 💪",
      "**Today (Day 6):** “How Long? Interview” — ask someone 3 questions. Write their answers with *for* or *since*.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-29": {
    id: "scheduled:winter-break-day-7",
    message: withSignOff(
      "📱 **Hi, class! It’s Tuesday, but no class today.** Let’s play in the app! 🎮",
      "**Today (Day 7):** Tap ☰ ➜ **Course Map** ➜ **Week 12** ➜ **Number Tower**. Play for 10 minutes.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-30": {
    id: "scheduled:winter-break-day-8",
    message: withSignOff(
      "🍲 **Hello, class!** Today is all about food. Yum! 😋",
      "**Today (Day 8):** “A Winter Food I Love” — *V1, V1-s, V2*. Who made it? Who makes it now? Write 4 sentences.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2026-12-31": {
    id: "scheduled:winter-break-day-9",
    message: withSignOff(
      "🎉 **Happy New Year’s Eve, class!** Have fun tonight and stay safe. 🥳",
      "**Today (Day 9):** “New Year Around the World” — scan the QR code and watch the video 2 times. Turn on captions (CC).",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2027-01-01": {
    id: "scheduled:winter-break-day-10",
    message: withSignOff(
      "🎆 **Happy New Year, class! Welcome to 2027!** 🥂✨",
      "**Today (Day 10, last day!):** “Hello, 2027!” — *will + because*. Write 3 goals for 2027.",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2027-01-02": {
    id: "scheduled:winter-break-catch-up-1",
    message: withSignOff(
      "⭐ **Hi, class! You did 10 days. Great job!** 🌟",
      CATCH_UP_DAY,
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2027-01-03": {
    id: "scheduled:winter-break-catch-up-2",
    message: withSignOff(
      "⭐ **Happy Sunday, class!** Only 2 days until we see each other. 😊",
      CATCH_UP_DAY,
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
  "2027-01-04": {
    id: "scheduled:winter-break-catch-up-3",
    message: withSignOff(
      "⭐ **Hi, class! Our break is almost over.** 🎒",
      CATCH_UP_DAY,
      "📄 **Class is tomorrow. Bring your packet and get a goody bag!**",
    ),
    footnote: WINTER_BREAK_FOOTNOTE,
  },
};

export function getScheduledAnnouncement(now: Date = new Date()): ScheduledAnnouncement | null {
  return SCHEDULED_ANNOUNCEMENTS[getLearnerDayKey(now)] ?? null;
}
