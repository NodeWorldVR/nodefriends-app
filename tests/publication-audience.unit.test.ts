import { describe, expect, it, vi } from "vitest";
import { canReadPersonalPublication, defaultPublicationAudience, publicationInput } from "../app/publications/audience";
import { genericAuthor, nodeWorldPublicationIdentity, nodeWorldVerifiedPublicationIdentity } from "../app/publications/repository.server";

describe("T-20 · audience des publications personnelles", () => {
  it.each([
    ["author", true, true], ["friend", true, true], ["other", false, true], ["guest", false, true],
    ["blocked", false, false], ["unverified", false, false],
  ] as const)("applique les deux audiences au lecteur %s", (viewer, friends, publicPost) => {
    expect(canReadPersonalPublication("FRIENDS", viewer)).toBe(friends);
    expect(canReadPersonalPublication("PUBLIC", viewer)).toBe(publicPost);
  });

  it("présélectionne Amis sans écraser un choix explicite Public", () => {
    expect(defaultPublicationAudience).toBe("FRIENDS");
    const form = new FormData();
    form.set("body", "Une publication");
    expect(publicationInput(form)).toBeNull();
    form.set("audience", "PUBLIC");
    expect(publicationInput(form)).toEqual({ audience: "PUBLIC", body: "Une publication" });
    form.set("body", "  ");
    expect(publicationInput(form)).toBeNull();
  });

  const api = new URL("https://nodeworld.example/");
  const reader = { userId: "lecteur", idToken: "fixture" };
  it.each([
    ["friends", "friend"], ["requestSent", "other"], ["requestReceived", "other"], ["none", "other"], ["blocked", "blocked"],
  ] as const)("lit la relation réelle %s, sans convertir une demande en amitié", async (relation, access) => {
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({
      user: { id: "auteur", username: "Ami_Test", email: "private@example.test" }, relation,
    }));
    expect(await nodeWorldPublicationIdentity(api, reader, "auteur", fetcher)).toEqual({
      access, label: relation === "blocked" ? genericAuthor : "Ami_Test",
    });
    expect(fetcher).toHaveBeenCalledWith(new URL("profiles/auteur", api), expect.objectContaining({ redirect: "error", cache: "no-store" }));
  });

  it.each([401, 403, 404, 502])("n’assimile pas un statut %s à l’absence de blocage", async status => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status }));
    expect(await nodeWorldPublicationIdentity(api, reader, "auteur", fetcher)).toEqual({ access: "unverified", label: genericAuthor });
  });
  it.each([[404, undefined], [403, undefined], [429, true], [503, true]] as const)(
    "distingue le refus et la vérification temporairement impossible (%s) sans ouvrir l’accès", async (status, temporary) => {
      const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status }));
      const result = await nodeWorldVerifiedPublicationIdentity(api, reader, "auteur", fetcher);
      expect(result.access).toBe("unverified");
      expect(result.temporary).toBe(temporary);
    },
  );

});
