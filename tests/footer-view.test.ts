import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FooterView, type FooterSettings } from "@/components/layout/FooterView";
import { isCurrentPath } from "@/components/layout/siteLinks";

const render = (settings: Partial<FooterSettings> = {}) =>
  renderToStaticMarkup(
    createElement(FooterView, {
      settings: { officialEmail: null, socialMediaLinks: [], secretariatAddress: null, ...settings },
    })
  );

describe("FooterView", () => {
  it("links to all eight destinations, without the officer login", () => {
    const html = render();
    for (const href of ["/", "/about", "/programs", "/documentation", "/news", "/agendas", "/join", "/partnership"])
      expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain("/admin");
  });

  it("shows the contact channels from settings (INT-04)", () => {
    const html = render({
      officialEmail: "humas@example.invalid",
      socialMediaLinks: [{ platform: "Instagram", label: "@contoh", url: "https://example.invalid/ig" }],
      secretariatAddress: "Gedung Contoh",
    } as Partial<FooterSettings>);
    for (const text of ["mailto:humas@example.invalid", "https://example.invalid/ig", "@contoh", "Gedung Contoh"])
      expect(html).toContain(text);
    expect(html).not.toContain("Isi formulir kemitraan");
  });

  it("shows a logo for known platforms and the name for others", () => {
    const html = render({
      socialMediaLinks: [
        { platform: "LinkedIn", label: "DAKAURI", url: "https://example.invalid/li" },
        { platform: "Mastodon", label: "@contoh", url: "https://example.invalid/ma" },
      ],
    });
    expect(html).toContain('aria-label="LinkedIn: DAKAURI"');
    expect(html).not.toContain(">LinkedIn");
    expect(html).toContain(">Mastodon</a>");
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
