export const primary = [
  ["/", "Beranda"],
  ["/about", "Tentang kami"],
  ["/programs", "Program"],
];
export const publication = [
  ["/documentation", "Dokumentasi"],
  ["/news", "Berita"],
  ["/agendas", "Agenda"],
];
export const participation = [
  ["/join", "Bergabung"],
  ["/partnership", "Kemitraan"],
];

export function isCurrentPath(href: string, path: string | null): boolean {
  return path === href || (href !== "/" && Boolean(path?.startsWith(href + "/")));
}
