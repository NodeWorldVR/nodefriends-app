import { describe, expect, it, vi } from "vitest";
import { hasShortsOrigin, playShortAutomatically, shortsActiveIndex, shortsAutoplayDefault, shortsEntry } from "../app/feed/shorts";

describe("Shorts", () => {
  it("démarre avec le son par défaut", async () => {
    const player = { muted: true, pause: vi.fn(), play: vi.fn(async () => {}) };
    expect(shortsAutoplayDefault).toBe(true);
    await expect(playShortAutomatically(player, () => true)).resolves.toBe("sound");
    expect(player.muted).toBe(false);
    expect(player.play).toHaveBeenCalledTimes(1);
  });

  it("réessaie une seule fois sans son si le navigateur refuse l’autoplay sonore", async () => {
    const player = { muted: true, pause: vi.fn(), play: vi.fn()
      .mockRejectedValueOnce(new DOMException("Bloqué", "NotAllowedError")).mockResolvedValueOnce(undefined) };
    await expect(playShortAutomatically(player, () => true)).resolves.toBe("muted");
    expect(player.muted).toBe(true);
    expect(player.play).toHaveBeenCalledTimes(2);
  });

  it("ne met pas en muet une vidéo illisible et ne relance pas une vidéo quittée", async () => {
    const player = { muted: false, pause: vi.fn(), play: vi.fn().mockRejectedValue(new DOMException("", "NotSupportedError")) };
    await expect(playShortAutomatically(player, () => true)).resolves.toBe("unavailable");
    expect(player.play).toHaveBeenCalledTimes(1);
    player.play.mockRejectedValue(new DOMException("", "NotAllowedError"));
    await expect(playShortAutomatically(player, () => false)).resolves.toBeUndefined();
    expect(player.play).toHaveBeenCalledTimes(2);
    expect(player.muted).toBe(false);
  });

  it("permet une action manuelle si les deux tentatives sont refusées", async () => {
    const player = { muted: false, pause: vi.fn(), play: vi.fn().mockRejectedValue(new DOMException("", "NotAllowedError")) };
    await expect(playShortAutomatically(player, () => true)).resolves.toBe("manual");
    expect(player.play).toHaveBeenCalledTimes(2);
  });

  it("ne garde qu’un Short au premier plan et distingue une visite directe", () => {
    expect(shortsActiveIndex(170, 400, 2)).toBe(0);
    expect(shortsActiveIndex(230, 400, 2)).toBe(1);
    expect(shortsActiveIndex(800, 400, 2)).toBe(1);
    expect(shortsActiveIndex(-20, 400, 2)).toBe(0);
    expect(hasShortsOrigin(shortsEntry)).toBe(true);
    expect(hasShortsOrigin(null)).toBe(false);
    expect(hasShortsOrigin({ fromShortsFeed: "true" })).toBe(false);
  });
});
