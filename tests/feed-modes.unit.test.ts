import { describe, expect, it } from "vitest";
import { feedModes, feedPageHref, galleryEntry, galleryPublicationHref, galleryReturnHref, personalFeedAuthors, resolveFeedMode } from "../app/feed/modes";

describe("Fil d’actualité", () => {
  it("n’a que Classique, Galerie et Shorts et ouvre Classique par défaut", () => {
    expect(feedModes.map(mode => mode.label)).toEqual(["Classique", "Galerie", "Shorts"]);
    expect(resolveFeedMode(null)).toBe("classique");
    expect(resolveFeedMode("mosaïque")).toBe("classique");
    expect(resolveFeedMode("galerie")).toBe("galerie");
    expect(resolveFeedMode("shorts")).toBe("shorts");
  });

  it("ne construit des sources personnelles qu’avec soi et les amitiés confirmées", () => {
    expect(personalFeedAuthors("moi", [{ id: "ami" }, { id: "moi" }, { id: "ami" }])).toEqual(["moi", "ami"]);
    expect(personalFeedAuthors("moi", [])).toEqual(["moi"]);
  });
});

describe("Navigation de la Galerie", () => {
  it("conserve le mode de la page en consultant les publications précédentes", () => {
    expect(feedPageHref("classique", "id-test")).toBe("/fil?avant=id-test");
    expect(feedPageHref("galerie", "id-test")).toBe("/fil?mode=galerie&avant=id-test");
  });

  it("utilise un lien de détail neutre ; seul un état associé au bon post et au même membre permet le retour", () => {
    const url = new URL(galleryPublicationHref("id-test"), "https://nodefriends.example");
    expect(url.pathname).toBe("/publications/id-test");
    expect(url.search).toBe("");
    expect(galleryReturnHref(null, "id-test", "alice")).toBeNull();
    expect(galleryReturnHref("galerie", "id-test", "alice")).toBeNull();
    const entry = galleryEntry("id-test", "alice", null);
    expect(galleryReturnHref(entry, "id-test", "alice")).toBe("/fil?mode=galerie");
    expect(galleryReturnHref(entry, "autre-post", "alice")).toBeNull();
    expect(galleryReturnHref(entry, "id-test", "bob")).toBeNull();
    expect(galleryReturnHref(entry, "id-test", null)).toBeNull();
  });

  it("conserve un curseur de page valide sans autoriser une URL de retour arbitraire", () => {
    const before = "7da91961-231e-4e56-852d-c02488d03040";
    expect(galleryReturnHref(galleryEntry("id-test", "alice", before), "id-test", "alice")).toBe("/fil?mode=galerie&avant=" + before);
    expect(galleryReturnHref({ gallery: { id: "id-test", viewer: "alice", before: "https://example.test" } }, "id-test", "alice")).toBe("/fil?mode=galerie");
  });
});
