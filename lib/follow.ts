/**
 * Moves a scene's own position toward the scroll. It eases in at `rate`, and never plays faster than
 * `top` (share of the scene per second), so a hard flick is shown as a quick scene and not as a cut.
 * Far behind (a skip, a jump to an anchor) it goes straight there.
 */
export function follow(at: number, target: number, dt: number, rate: number, top: number) {
  const gap = target - at;
  if (Math.abs(gap) > 0.6) return target;
  const step = gap * (1 - Math.exp(-dt * rate));
  const most = (top + Math.abs(gap) * 0.8) * dt;
  return at + Math.max(-most, Math.min(most, step));
}
