import { describe, expect, it, vi } from "vitest";
import { nodeWorldFriends, parseFriendsAction } from "../app/friends/nodeworld-friends.server";

const api = new URL("https://nodeworld.example/api/");
const id = "bbbbbbbb-1111-2222-3333-444444444444";
const person = { id, username: "Ami_Test", profileImageUrl: null };
const form = (fields: Record<string, string>) => {
  const values = new FormData();
  for (const [key, value] of Object.entries(fields)) values.set(key, value);
  return values;
};

describe("T-19.02 · adaptations du contrat amis NodeWorld", () => {
  it("normalise le pseudo et refuse une action inconnue ou un identifiant non valable", () => {
    expect(parseFriendsAction(form({ intent: "send", username: " Ami_Test " }))).toEqual({ kind: "send", username: "Ami_Test" });
    expect(parseFriendsAction(form({ intent: "send", username: " " }))).toBeNull();
    expect(parseFriendsAction(form({ intent: "send", username: "a".repeat(41) }))).toBeNull();
    expect(parseFriendsAction(form({ intent: "update", id }))).toBeNull();
    expect(parseFriendsAction(form({ intent: "accept", id: "../me" }))).toBeNull();
  });

  it.each([
    ["accept", "POST", `friends/request/${id}/accept`],
    ["reject", "POST", `friends/request/${id}/reject`],
    ["cancel", "DELETE", `friends/request/${id}`],
    ["remove", "DELETE", `friends/${id}`],
  ] as const)("raccorde %s au bon contrat HTTP", async (kind, method, path) => {
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ success: true }));
    await nodeWorldFriends(api, "identite-fictive", fetcher).mutate({ kind, id });
    expect(fetcher).toHaveBeenCalledOnce();
    expect(fetcher).toHaveBeenCalledWith(new URL(path, api), expect.objectContaining({
      method, redirect: "error", cache: "no-store", headers: expect.objectContaining({ Authorization: "Bearer identite-fictive" }),
    }));
  });

  it("transmet le pseudo et respecte la décision d’accepter une demande croisée renvoyée par NodeWorld", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ accepted: true }));
    const result = await nodeWorldFriends(api, "jeton", fetcher).mutate({ kind: "send", username: "Ami_Test" });
    expect(result).toBe("accepted");
    expect(fetcher).toHaveBeenCalledWith(new URL("friends/request", api), expect.objectContaining({
      method: "POST", body: JSON.stringify({ username: "Ami_Test" }),
    }));
  });

  it("ne transmet que les champs utilisés par l’écran, pas les champs de compte", async () => {
    const fetcher = vi.fn<typeof fetch>(async (url) => String(url).endsWith("/friends")
      ? Response.json({ friends: [{ ...person, email: "private@example.test", profileImageUrl: "javascript:alert(1)" }] })
      : Response.json({ requests: [] }));
    await expect(nodeWorldFriends(api, "jeton", fetcher).read()).resolves.toEqual({ friends: [person], received: [], sent: [] });
  });

  it("ne réessaie pas un envoi refusé et ne prend pas une panne pour une liste vide", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status: 403 }));
    const service = nodeWorldFriends(api, "jeton", fetcher);
    await expect(service.mutate({ kind: "send", username: "Ami_Test" })).rejects.toMatchObject({ status: 403 });
    expect(fetcher).toHaveBeenCalledOnce();
    await expect(service.read()).rejects.toMatchObject({ status: 403 });
  });
});
