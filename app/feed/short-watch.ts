/** A short clip must reach its end; seeking is not counted by the player. */
export function shortViewThreshold(seconds: number, duration: number, ended: boolean) {
  return seconds >= 3 || (ended && Number.isFinite(duration) && duration > 0 && duration < 3 &&
    seconds >= Math.max(duration - 0.05, duration * 0.95));
}
