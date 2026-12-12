import { describe, expect, it } from "vitest";
import { queuedRequestAfterBlock } from "../app/friends/pending-block";

describe("Intentions d’amitié non transmises après un blocage", () => {
  it("annule une cible exacte seulement après confirmation", () => {
    expect(queuedRequestAfterBlock("Bob", "Bob", true)).toBe("cancel");
    expect(queuedRequestAfterBlock("Bob", "Bob", false)).toBe("pause");
  });
  it("ne supprime pas un pseudo dont seule la casse correspond", () => {
    expect(queuedRequestAfterBlock("BOB", "Bob", true)).toBe("pause");
    expect(queuedRequestAfterBlock("bob", "Bob", true)).toBe("pause");
  });
});

describe("Identité utilisée lors de l’annulation", () => {
  it("n’utilise jamais un libellé générique ou un profil masqué comme pseudo canonique", async () => {
    const { nodeWorldVerifiedPublicationIdentity } = await import("../app/publications/repository.server");
    const api = new URL("https://nodeworld.example/");
    const viewer = { userId: "alice", idToken: "fixture" };
    const apiResult = (identity: { id: string; username?: string }, relation: string) =>
      async () => Response.json({ user: identity, relation });
    const target = await nodeWorldVerifiedPublicationIdentity(api, viewer, "bob", apiResult({ id: "bob", username: "Bob" }, "other"));
    expect(target.username).toBeUndefined(); // une relation inconnue ne donne pas une identité.
    expect((await nodeWorldVerifiedPublicationIdentity(api, viewer, "bob", apiResult({ id: "bob", username: "Bob" }, "none"))).username).toBe("Bob");
    expect((await nodeWorldVerifiedPublicationIdentity(api, viewer, "bob", apiResult({ id: "bob", username: "Bob" }, "blocked"))).username).toBeUndefined();
    expect((await nodeWorldVerifiedPublicationIdentity(api, viewer, "alice", apiResult({ id: "alice" }, "self"))).username).toBeUndefined();
  });
});
