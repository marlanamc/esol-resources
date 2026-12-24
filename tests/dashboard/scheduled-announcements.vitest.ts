import { describe, expect, it } from "vitest";
import { getScheduledAnnouncement, SCHEDULED_ANNOUNCEMENTS } from "@/lib/scheduled-announcements";
import { renderAnnouncementMarkdown } from "@/utils/announcementMarkdown";

describe("scheduled homepage announcements", () => {
  it("has one announcement per packet day, each with its own id", () => {
    const thanksgiving = ["2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30"];
    const winterBreak = [
      "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29",
      "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04",
    ];
    const days = [...thanksgiving, ...winterBreak];
    expect(Object.keys(SCHEDULED_ANNOUNCEMENTS)).toEqual(days);
    const ids = Object.values(SCHEDULED_ANNOUNCEMENTS).map((a) => a.id);
    expect(new Set(ids).size).toBe(days.length);
  });

  it("switches at midnight Eastern, not UTC", () => {
    // 11pm ET Wed Nov 25 is already Nov 26 in UTC.
    expect(getScheduledAnnouncement(new Date("2026-11-26T04:00:00Z"))?.id).toBe("scheduled:thanksgiving-writing-day-1");
    expect(getScheduledAnnouncement(new Date("2026-11-26T05:00:00Z"))?.id).toBe("scheduled:thanksgiving-writing-day-2");
  });

  it("is gone before and after the packet week", () => {
    expect(getScheduledAnnouncement(new Date("2026-11-24T20:00:00Z"))).toBeNull();
    expect(getScheduledAnnouncement(new Date("2026-12-01T15:00:00Z"))).toBeNull();
  });

  it("renders the Wednesday message with the no-class line", () => {
    const html = renderAnnouncementMarkdown(SCHEDULED_ANNOUNCEMENTS["2026-11-25"].message);
    expect(html).toContain("<strong>No class tomorrow. Happy Thanksgiving!</strong>");
    expect(html).toContain("<em>just, already, yet</em>");
  });
});

describe("Google Classroom link for students who missed class", () => {
  const thanksgivingDays = Object.entries(SCHEDULED_ANNOUNCEMENTS)
    .filter(([day]) => day <= "2026-11-30")
    .map(([, announcement]) => announcement);

  it("is a footnote on every Thanksgiving day, not part of the main message", () => {
    for (const { message, footnote } of thanksgivingDays) {
      expect(message).not.toContain("classroom.google.com");
      const html = renderAnnouncementMarkdown(footnote ?? "");
      expect(html).toContain("Missed class on Tuesday?");
      expect(html).toContain(
        '<a href="https://classroom.google.com/c/ODc4MTA5Mzc4NTU5/m/ODkyODk3NzcyNTQ3/details" target="_blank"'
      );
    }
  });
});

describe("winter break packet announcements", () => {
  it("starts Wed Dec 23 at midnight Eastern and ends after Mon Jan 4", () => {
    expect(getScheduledAnnouncement(new Date("2026-12-23T04:59:00Z"))).toBeNull();
    expect(getScheduledAnnouncement(new Date("2026-12-23T05:00:00Z"))?.id).toBe("scheduled:winter-break-day-1");
    expect(getScheduledAnnouncement(new Date("2027-01-01T15:00:00Z"))?.id).toBe("scheduled:winter-break-day-10");
    expect(getScheduledAnnouncement(new Date("2027-01-05T15:00:00Z"))).toBeNull();
  });

  it("links the Winter Break Packet on Google Classroom on every day, as a footnote", () => {
    const winterBreakDays = Object.entries(SCHEDULED_ANNOUNCEMENTS)
      .filter(([day]) => day >= "2026-12-23")
      .map(([, announcement]) => announcement);
    expect(winterBreakDays).toHaveLength(13);
    for (const { message, footnote } of winterBreakDays) {
      expect(message).not.toContain("classroom.google.com");
      const html = renderAnnouncementMarkdown(footnote ?? "");
      expect(html).toContain("Missed our last class?");
      expect(html).toContain(
        '<a href="https://classroom.google.com/c/ODc4MTA5Mzc4NTU5/m/ODg0MDIyOTcwNDU3/details" target="_blank"'
      );
    }
  });

  it("reminds students to bring the packet the day before class", () => {
    const html = renderAnnouncementMarkdown(SCHEDULED_ANNOUNCEMENTS["2027-01-04"].message);
    expect(html).toContain("<strong>Class is tomorrow. Bring your packet and get a goody bag!</strong>");
  });

  it("greets the class and signs off from Marlie every day", () => {
    const christmasEve = renderAnnouncementMarkdown(SCHEDULED_ANNOUNCEMENTS["2026-12-24"].message);
    expect(christmasEve).toContain("<strong>Merry Christmas Eve, class!</strong>");
    for (const [day, { message }] of Object.entries(SCHEDULED_ANNOUNCEMENTS)) {
      if (day < "2026-12-23") continue;
      expect(message).toContain("class");
      expect(renderAnnouncementMarkdown(message)).toContain("<em>See you on January 5! Marlie</em>");
    }
  });
});
