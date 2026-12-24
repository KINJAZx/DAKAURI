import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DivisionBand } from "@/components/about/DivisionBand";
import { ValueDeck } from "@/components/about/ValueDeck";
import { splitDivisionName } from "@/lib/divisionName";
import { getPublicMilestones } from "@/lib/services/publicData";

type Props = ComponentProps<typeof DivisionBand>;

const officer = (officerId: number, photo = false) => ({
  officerId,
  divisionId: 1,
  divisionName: "Sosial Masyarakat (Sosmas)",
  name: `Pengurus ${officerId}`,
  position: "Anggota",
  ...(photo ? { photo: { url: "/p.webp", alt: `Potret ${officerId}`, width: 860, height: 1000 } } : {}),
});

const render = (name: string, officers: unknown[]) =>
  renderToStaticMarkup(
    createElement(DivisionBand, {
      division: { divisionId: 1, name, description: "Tugas divisi", displayOrder: 1 },
      officers: officers as Props["officers"],
    })
  );

describe("Tentang kami (FR-02)", () => {
  it("reads the short division name from the brackets", () => {
    expect(splitDivisionName("Kewirausahaan (KWU)")).toEqual({ short: "KWU", full: "Kewirausahaan" });
    expect(splitDivisionName("Riset")).toEqual({ short: null, full: "Riset" });
  });

  it("gives each division its own object and a new division the fallback", () => {
    const objects = { BPH: "kabar", KWU: "usaha", Sosmas: "peduli", PSDM: "tunas", Kominfo: "kamera" };
    for (const [short, object] of Object.entries(objects)) {
      expect(render(`Nama (${short})`, [])).toContain(`/3d/${object}.webp`);
    }
    expect(render("Riset", [])).toContain("/3d/desa.webp");
  });

  it("shows a portrait only when the service sends one, else a silhouette", () => {
    const html = render("Sosial Masyarakat (Sosmas)", [officer(1, true), officer(2), officer(3)]);
    expect(html).toContain('alt="Potret 1"');
    expect(html.match(/<svg/g)).toHaveLength(2);
    expect(html).toContain("Pengurus 2");
    expect(html).toContain('data-few="false"');
  });

  it("says so when a division has no officers in the period", () => {
    expect(render("Kewirausahaan (KWU)", [])).toContain("Belum ada pengurus pada periode ini.");
  });

  it("prints every core value as a heading", () => {
    const html = renderToStaticMarkup(createElement(ValueDeck, { values: ["A", "B", "C", "D", "E", "F"] }));
    expect(html.match(/<h3/g)).toHaveLength(6);
  });

  it("lists at most three published milestones, oldest first", async () => {
    const rows = await getPublicMilestones();
    expect(rows.length).toBeLessThanOrEqual(3);
    expect(rows.map((r) => r.year)).toEqual(rows.map((r) => r.year).sort((a, b) => a - b));
    for (const r of rows) expect(r.label).not.toContain(String(r.year));
  });
});
