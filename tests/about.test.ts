import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Crew } from "@/components/about/Crew";
import { ValueDeck } from "@/components/about/ValueDeck";
import { boardSeats } from "@/lib/crew";
import { splitDivisionName } from "@/lib/divisionName";
import { getPublicMilestones } from "@/lib/services/publicData";

type Props = ComponentProps<typeof Crew>;

const sosmas = { divisionId: 1, name: "Sosial Masyarakat (Sosmas)", description: "Tugas divisi", displayOrder: 2 };
const bph = { divisionId: 9, name: "Badan Pengurus Harian (BPH)", description: "Tugas BPH", displayOrder: 1 };

const officer = (officerId: number, extra: object = {}) => ({
  officerId,
  divisionId: 1,
  name: `Pengurus ${officerId}`,
  position: "Anggota",
  ...extra,
});
const portrait = { photo: { url: "/p.webp", alt: "Potret", width: 860, height: 1000 } };
const team = (extra: object = {}) => ({
  teamPhotoId: 1,
  divisionId: 1,
  position: "",
  isCutout: true,
  widthPct: 80,
  offsetX: 0,
  offsetY: -12,
  photo: { assetId: 1, url: "/tim.webp", alt: "Tim", width: 1200, height: 900 },
  ...extra,
});

const render = (divisions: unknown[], officers: unknown[] = [], teamPhotos: unknown[] = []) =>
  renderToStaticMarkup(createElement(Crew, { divisions, officers, teamPhotos } as Props));

describe("Tentang kami (FR-02)", () => {
  it("reads the short division name from the brackets", () => {
    expect(splitDivisionName("Kewirausahaan (KWU)")).toEqual({ short: "KWU", full: "Kewirausahaan" });
    expect(splitDivisionName("Riset")).toEqual({ short: null, full: "Riset" });
  });

  it("puts officers with the same position on one seat, leaders first", () => {
    const seats = boardSeats(
      [
        { position: "Bendahara", name: "A" },
        { position: "Wakil Ketua Umum", name: "B" },
        { position: "bendahara ", name: "C" },
        { position: "Ketua Umum", name: "D" },
      ],
      [{ position: "Sekretaris" }, { position: "BENDAHARA" }, { position: "" }]
    );
    expect(seats.map((s) => s.title)).toEqual(["Ketua Umum", "Wakil Ketua Umum", "Sekretaris", "Bendahara"]);
    expect(seats[3].officers).toHaveLength(2);
    expect(seats[3].team).toEqual({ position: "BENDAHARA" });
    expect(seats[2].officers).toHaveLength(0);
  });

  it("joins numbered positions until one of them has its own photo", () => {
    const people = [
      { position: "Sekretaris 2" },
      { position: "Sekretaris 1" },
      { position: "Ketua Umum 2024/2025" },
    ];
    const shared = boardSeats(people, [{ position: "Sekretaris" }]);
    expect(shared.map((s) => s.title)).toEqual(["Ketua Umum 2024/2025", "Sekretaris"]);
    expect(shared[1].officers.map((o) => o.position)).toEqual(["Sekretaris 1", "Sekretaris 2"]);
    expect(shared[1].team).not.toBeNull();

    const alone = boardSeats(people, [{ position: "Sekretaris 2" }, { position: "sekretaris 1" }]);
    expect(alone.map((s) => s.officers.length)).toEqual([1, 1, 1]);
    expect(alone.map((s) => s.title)).toEqual(["Ketua Umum 2024/2025", "Sekretaris 1", "Sekretaris 2"]);
  });

  it("lists both names of a shared seat with their number", () => {
    const html = render(
      [bph],
      [officer(2, { divisionId: 9, position: "Bendahara 2" }), officer(1, { divisionId: 9, position: "Bendahara 1" })],
      [team({ divisionId: 9, position: "Bendahara" })]
    );
    expect(html).toContain("<h4>Bendahara</h4><p>1. Pengurus 1</p><p>2. Pengurus 2</p>");
  });

  it("shows BPH as a stage and every other division as a poster", () => {
    const html = render(
      [bph, sosmas],
      [officer(1, { divisionId: 9, position: "Ketua Umum" })],
      [team({ divisionId: 9, position: "Ketua Umum", photo: { ...team().photo, url: "/ketua.webp" } }), team()]
    );
    expect(html.match(/class="crew-board"/g)).toHaveLength(1);
    expect(html.match(/class="crew-team"/g)).toHaveLength(1);
    expect(html).toContain('src="/ketua.webp"');
    expect(html).toContain('src="/tim.webp"');
    expect(html).toContain("--w:80;--x:0;--y:-12");
    expect(html).not.toContain("/3d/");
  });

  it("uses a silhouette without a photo and keeps the names in a list", () => {
    const html = render([sosmas], [officer(1), officer(2)]);
    expect(html).toContain('class="crew-shape"');
    expect(html).toContain("<summary>Daftar pengurus</summary>");
    expect(html).toContain("Pengurus 2");
    expect(html).not.toContain("crew-members\"");
  });

  it("shows portraits once one member has a photo", () => {
    const html = render([sosmas], [officer(1, portrait), officer(2), officer(3), officer(4)]);
    expect(html).toContain('alt="Potret"');
    expect(html).toContain("Lihat semua 4 anggota");
    expect(html).not.toContain("<details");
  });

  it("says so when a division has no officers and no photo in the period", () => {
    expect(render([sosmas])).toContain("Belum ada pengurus pada periode ini.");
    expect(render([bph])).toContain("Belum ada pengurus pada periode ini.");
    expect(render([sosmas], [], [team()])).not.toContain("Belum ada pengurus");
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
