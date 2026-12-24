import { ALIASES } from "./vocabulary";

/** Edit distance where swapping two neighbouring letters counts as one typo. */
export function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

const SUFFIXES = ["nya", "kah", "lah", "kan", "ku", "mu", "an", "in", "i"];
const PREFIXES: [string, string][] = [
  ["meng", ""], ["meny", "s"], ["mem", "p"], ["mem", ""], ["men", "t"], ["men", ""], ["me", ""],
  ["ber", ""], ["ter", ""], ["di", ""], ["ke", ""], ["se", ""], ["ng", ""], ["nge", ""], ["ny", "s"],
];

/** Indonesian affixes hide known words: "syaratnya", "didaftarkan", "ngedonasiin". */
export function wordForms(word: string): string[] {
  const forms = [word];
  const add = (w: string) => w.length >= 3 && !forms.includes(w) && forms.push(w);
  for (const s of SUFFIXES) if (word.endsWith(s)) add(word.slice(0, -s.length));
  for (const base of [...forms]) for (const s of SUFFIXES) if (base.endsWith(s)) add(base.slice(0, -s.length));
  for (const base of [...forms]) for (const [p, to] of PREFIXES) if (base.startsWith(p)) add(to + base.slice(p.length));
  return forms;
}

export function clean(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/(.)\1{2,}/g, "$1") // "haloooo"
    .replace(/\b(di|ke|dari) mana\b/g, "$1mana")
    .replace(/\bkerja sama\b/g, "kerjasama")
    .replace(/\bterima kasih\b/g, "makasih")
    .replace(/\bopen rec(ruitment)?\b/g, "oprec")
    .replace(/\bibu kota\b/g, "ibukota")
    .replace(/\s+/g, " ")
    .trim();
}

export const tokenize = (cleaned: string) => cleaned.split(" ").filter(Boolean).map((w) => ALIASES[w] ?? w);
