import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AgendaCard } from "@/components/home/AgendaCard";
import { daysUntilLabel } from "@/lib/labels";

const event = "2026-12-29T14:47:00.000Z"; // 21.47 WIB

describe("daysUntilLabel", () => {
  it("counts calendar days in WIB", () => {
    expect(daysUntilLabel(event, new Date("2026-12-24T03:00:00Z"))).toBe("5 hari lagi");
    expect(daysUntilLabel(event, new Date("2026-12-28T16:59:00Z"))).toBe("Besok");
    expect(daysUntilLabel(event, new Date("2026-12-28T17:00:00Z"))).toBe("Hari ini");
  });

  it("stays silent for past or invalid dates", () => {
    expect(daysUntilLabel(event, new Date("2026-12-30T00:00:00Z"))).toBeNull();
    expect(daysUntilLabel("bukan tanggal")).toBeNull();
  });
});

describe("AgendaCard (FR-05)", () => {
  it("shows the date, time, place and division", () => {
    const html = renderToStaticMarkup(
      createElement(AgendaCard, {
        now: new Date("2026-12-24T03:00:00Z"),
        agenda: { title: "Sosialisasi", eventDateTime: event, location: "Auditorium", divisionName: "Pengabdian" },
      })
    );
    for (const text of ["Agenda terdekat", "5 hari lagi", "Selasa, 29 Desember 2026", "21.47", "Auditorium", "Pengabdian"])
      expect(html).toContain(text);
  });

  it("keeps the link when nothing is scheduled", () => {
    const html = renderToStaticMarkup(createElement(AgendaCard, { agenda: null }));
    expect(html).toContain("Belum ada agenda mendatang");
    expect(html).toContain('href="/agendas"');
    expect(html).not.toContain("agenda-date");
  });
});
