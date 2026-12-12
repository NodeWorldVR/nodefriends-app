export const shortsSoundBlocked = "Le navigateur bloque la lecture automatique avec le son. La vidéo est en muet.";

type Player = { muted: boolean; play(): Promise<void>; pause(): void };
const denied = (error: unknown) => typeof error === "object" && error !== null && "name" in error && error.name === "NotAllowedError";

export async function playShortAutomatically(player: Player, isCurrent: () => boolean) {
  player.muted = false;
  try {
    await player.play();
    if (isCurrent()) return "sound";
  } catch (error) {
    if (!isCurrent()) return;
    if (!denied(error)) return "unavailable";
    player.muted = true;
    try {
      await player.play();
      if (isCurrent()) return "muted";
    } catch (retryError) {
      if (isCurrent()) return denied(retryError) ? "manual" : "unavailable";
    }
  }
}

export function shortsActiveIndex(top: number, height: number, count: number) {
  return height <= 0 || count <= 0 ? 0 : Math.min(count - 1, Math.max(0, Math.round(top / height)));
}

export const shortsEntry = { fromShortsFeed: true } as const;

export function hasShortsOrigin(state: unknown) {
  return typeof state === "object" && state !== null &&
    "fromShortsFeed" in state && state.fromShortsFeed === true;
}

export const shortsAutoplayDefault = true;
