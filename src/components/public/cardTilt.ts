import type { PointerEvent } from "react";

const keys = ["--rx", "--ry", "--mx", "--my"];

/** Tilts a glass card toward the mouse. Returns the pointer position from -1 to 1 across the card. */
export function tiltCard(event: PointerEvent<HTMLElement>): number | null {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (2 * (event.clientX - box.left)) / box.width - 1;
  const y = (2 * (event.clientY - box.top)) / box.height - 1;
  card.style.setProperty("--rx", -y * 8.5 + "deg");
  card.style.setProperty("--ry", x * 12.5 + "deg");
  card.style.setProperty("--mx", (x + 1) * 50 + "%");
  card.style.setProperty("--my", (y + 1) * 50 + "%");
  return x;
}

export function resetCard(card: HTMLElement) {
  for (const key of keys) card.style.removeProperty(key);
}
