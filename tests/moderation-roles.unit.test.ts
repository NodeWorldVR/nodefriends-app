import { describe, expect, it, vi } from "vitest";
import { changeLocalModerator, moderatorId, nodeWorldAdmin, platformModerationRole } from "../app/moderation/roles.server";

const api = new URL("https://nodeworld.example/api/");
const id = "3f109aee-33aa-4421-8704-423db02f1d0c";
const viewer = { userId: id, idToken: "server-fixture" };
const reply = (value: unknown) => vi.fn<typeof fetch>().mockImplementation(async () => Response.json(value));

describe("T-38.01 · rôles de modération", () => {
  it("utilise le statut serveur de NodeWorld, sans redirection ni cache", async () => {
    const fetcher = reply({ isAdmin: true });
    expect(await nodeWorldAdmin(api, viewer.idToken, fetcher)).toBe(true);
    expect(fetcher).toHaveBeenCalledWith(new URL("auth/session", api), expect.objectContaining({
      method: "GET", headers: { Accept: "application/json", Authorization: "Bearer server-fixture" },
      redirect: "error", cache: "no-store",
    }));
  });

  it.each([{ isAdmin: "true" }, { isAdmin: false }, {}, null, { role: "OWNER" }])(
    "ne donne pas le droit admin sur une réponse sans confirmation stricte : %j", async body => {
      expect(await nodeWorldAdmin(api, viewer.idToken, reply(body))).toBe(false);
    },
  );

  it("ne donne aucun droit NodeWorld sur erreur HTTP ou réseau", async () => {
    expect(await nodeWorldAdmin(api, viewer.idToken, vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 })))).toBe(false);
    expect(await nodeWorldAdmin(api, viewer.idToken, vi.fn<typeof fetch>().mockRejectedValue(new Error("offline")))).toBe(false);
  });

  it("distingue le droit local et relit son existence après révocation", async () => {
    const findUnique = vi.fn().mockResolvedValueOnce({ userId: id }).mockResolvedValueOnce(null);
    const db = { nodeFriendsModerator: { findUnique } } as unknown as Parameters<typeof platformModerationRole>[0];
    const fetcher = reply({ isAdmin: false });
    expect(await platformModerationRole(db, api, viewer, fetcher)).toBe("nodefriends-moderator");
    expect(await platformModerationRole(db, api, viewer, fetcher)).toBeNull();
    expect(findUnique).toHaveBeenCalledTimes(2);
    expect(await platformModerationRole(db, api, viewer, reply({ isAdmin: true }))).toBe("nodeworld-admin");
    expect(findUnique).toHaveBeenCalledTimes(2);
  });

  it("normalise les identifiants et écrit seulement dans le registre local", async () => {
    expect(moderatorId(" " + id.toUpperCase() + " ")).toBe(id);
    expect(moderatorId("alice")).toBeNull();
    const createMany = vi.fn();
    const deleteMany = vi.fn();
    const db = { nodeFriendsModerator: { createMany, deleteMany } } as unknown as Parameters<typeof changeLocalModerator>[0];
    await changeLocalModerator(db, "grant", id);
    await changeLocalModerator(db, "revoke", id);
    expect(createMany).toHaveBeenCalledWith({ data: { userId: id }, skipDuplicates: true });
    expect(deleteMany).toHaveBeenCalledWith({ where: { userId: id } });
  });
});
