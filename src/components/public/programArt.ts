const motifs: Record<string, "buku" | "usaha" | "air"> = {
  "php2d-2020-kampung-surupan": "air",
  "dambades-2024-renovasi-madrasah": "usaha",
  "dambades-2025-paviliun-literasi": "buku",
};

export function programArt(slug: string) {
  return Object.hasOwn(motifs, slug) ? motifs[slug] : null;
}
