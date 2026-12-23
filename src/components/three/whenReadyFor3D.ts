/**
 * Mouse visitors get the live model after `delay`. Touch visitors keep the poster until they
 * first touch the model, so a phone never downloads the 3D engine just to scroll past it.
 */
export function whenReadyFor3D(host: HTMLElement | null, delay: number, start: () => void) {
  if (host && matchMedia("(pointer: coarse)").matches) {
    host.addEventListener("pointerdown", start, { once: true });
    return () => host.removeEventListener("pointerdown", start);
  }
  const timer = window.setTimeout(start, delay);
  return () => clearTimeout(timer);
}
