/** "Kewirausahaan (KWU)" gives KWU and Kewirausahaan. A name without brackets stays whole. */
export function splitDivisionName(name: string) {
  const match = name.trim().match(/^(.+?)\s*\(([^()]{1,12})\)$/);
  return match ? { short: match[2].trim(), full: match[1] } : { short: null, full: name.trim() };
}
