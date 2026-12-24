export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";

export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays once and resolves at the end. Visitors who turn motion off get the end state at once. */
export function play(el: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions): Promise<unknown> {
  if (!el || isCalm()) return Promise.resolve();
  return el.animate(frames, { easing: EASE_OUT, fill: "backwards", ...options }).finished.catch(() => undefined);
}
