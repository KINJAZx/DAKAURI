import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ImpactBand } from "@/components/home/ImpactBand";

type Program = ComponentProps<typeof ImpactBand>["program"];

const metric = (metricId: number, year = 2025, value = "450") => ({
  metricId,
  programId: 1,
  metricName: `Angka ${metricId}`,
  value,
  unit: "unit",
  year,
  dataSource: `Sumber ${metricId}`,
});

const render = (change: Partial<Program> = {}) =>
  renderToStaticMarkup(
    createElement(ImpactBand, {
      program: {
        title: "DAMBADES 2025: Paviliun Literasi",
        slug: "dambades-2025-paviliun-literasi",
        cover: null,
        metrics: [metric(1), metric(2), metric(3)],
        ...change,
      } as Program,
    })
  );

describe("ImpactBand (FR-03)", () => {
  it("shows name, unit, year and source of every figure", () => {
    const html = render();
    expect(html).toContain("<p>DAMBADES 2025</p>");
    expect(html).toContain("/3d/buku.webp");
    expect(html).toContain("Sumber data 2025");
    for (const id of [1, 2, 3]) expect(html).toContain(`Sumber ${id}`);
    expect(html).not.toContain("angka lainnya");
  });

  it("prints each year when the figures come from different years", () => {
    const html = render({ metrics: [metric(1, 2024), metric(2), metric(3)] });
    expect(html).toContain("Angka 1, 2024");
    expect(html).not.toContain("Sumber data 20");
  });

  it("links to the program for figures beyond the first three", () => {
    const html = render({ metrics: [1, 2, 3, 4, 5].map((id) => metric(id)) });
    expect(html).toContain("Lihat 2 angka lainnya");
    expect(html).not.toContain("Sumber 4");
  });

  it("falls back to the permitted cover, then to no picture", () => {
    expect(render({ slug: "baru", cover: { url: "/c.webp", alt: "Foto" } as Program["cover"] })).toContain(
      "band-cover"
    );
    expect(render({ slug: "baru", title: "Tanpa label" })).not.toContain("<img");
  });
});
