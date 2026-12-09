import { describe, expect, it } from "vitest";
import { feedModes, feedPageHref, galleryPublicationHref, galleryReturnHref, personalFeedAuthors, resolveFeedMode } from "../app/feed/modes";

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

  it("ouvre le détail avec un retour uniquement vers la Galerie, sans URL libre", () => {
    const url = new URL(galleryPublicationHref("id-test"), "https://nodefriends.example");
    expect(url.pathname).toBe("/publications/id-test");
    expect(galleryReturnHref(url.searchParams.get("depuis"))).toBe("/fil?mode=galerie");
    expect(galleryReturnHref("https://example.com")).toBeNull();
    expect(galleryReturnHref(null)).toBeNull();
  });
});
