import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FooterView, type FooterSettings } from "@/components/layout/FooterView";
import { isCurrentPath } from "@/components/layout/siteLinks";

const render = (settings: Partial<FooterSettings> = {}) =>
  renderToStaticMarkup(
    createElement(FooterView, {
      settings: { officialEmail: null, whatsappUrl: null, socialMediaLinks: [], secretariatAddress: null, ...settings },
    })
  );

describe("FooterView", () => {
  it("links to all eight destinations and the officer login", () => {
    const html = render();
    for (const href of ["/", "/about", "/programs", "/documentation", "/news", "/agendas", "/join", "/partnership", "/admin/login"])
      expect(html).toContain(`href="${href}"`);
  });

  it("shows the contact channels from settings (INT-04)", () => {
    const html = render({
      officialEmail: "humas@example.invalid",
      whatsappUrl: "https://wa.me/6281200000000",
      socialMediaLinks: [{ platform: "Instagram", label: "@contoh", url: "https://example.invalid/ig" }],
      secretariatAddress: "Gedung Contoh",
    } as Partial<FooterSettings>);
    for (const text of ["mailto:humas@example.invalid", "https://wa.me/6281200000000", "https://example.invalid/ig", "@contoh", "Gedung Contoh"])
      expect(html).toContain(text);
    expect(html).not.toContain("Isi formulir kemitraan");
  });

  it("points to the partnership form when no channel is set", () => {
    const html = render();
    expect(html).toContain("Isi formulir kemitraan");
    expect(html).not.toContain("mailto:");
  });
});

describe("isCurrentPath", () => {
  it("matches a section and its detail pages, but Home only exactly", () => {
    expect(isCurrentPath("/news", "/news/kabar")).toBe(true);
    expect(isCurrentPath("/", "/news")).toBe(false);
    expect(isCurrentPath("/", "/")).toBe(true);
    expect(isCurrentPath("/news", "/newsletter")).toBe(false);
  });
});
