import { describe, expect, it } from "vitest";
import { classicEntry, hasClassicOrigin, feedModes, feedPageHref, galleryEntry, galleryPublicationHref, galleryReturnHref, personalFeedAuthors, resolveFeedMode } from "../app/feed/modes";

import { feedUpdateHref, parseFeedUpdateQuery } from "../app/feed/updates";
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

describe("Détection des nouvelles publications", () => {
  const id = "7da91961-231e-4e56-852d-c02488d03040";
  const since = 1796893432123;
  it("transmet le mode, la date de lecture et les IDs déjà affichés", () => {
    const url = new URL(feedUpdateHref("galerie", since, [id, id]), "https://nodefriends.example");
    expect(url.pathname).toBe("/fil/nouvelles-publications");
    expect(parseFeedUpdateQuery(url.searchParams)).toEqual({ mode: "galerie", since: new Date(since), exclude: [id] });
  });
  it("refuse Shorts, les dates invalides et les listes non bornées", () => {
    for (const query of [
      "mode=shorts&depuis=" + since, "mode=galerie&depuis=NaN", "mode=classique&depuis=-2",
      "mode=classique&depuis=" + since + "&affichee=invalide",
      "mode=classique&depuis=" + since + ("&affichee=" + id).repeat(31),
    ]) expect(parseFeedUpdateQuery(new URLSearchParams(query))).toBeNull();
  });
});

describe("Retour dans Classique", () => {
  const post = "7da91961-231e-4e56-852d-c02488d03040";
  it("reconnaît uniquement l’entrée locale du même post et membre", () => {
    const origin = classicEntry(post, "alice");
    expect(hasClassicOrigin(origin, post, "alice")).toBe(true);
    expect(hasClassicOrigin(origin, post, "bob")).toBe(false);
    expect(hasClassicOrigin(origin, post, null)).toBe(false);
    expect(hasClassicOrigin(origin, "8da91961-231e-4e56-852d-c02488d03040", "alice")).toBe(false);
    expect(hasClassicOrigin(galleryEntry(post, "alice", null), post, "alice")).toBe(false);
    expect(hasClassicOrigin({ classique: true }, post, "alice")).toBe(false);
    expect(hasClassicOrigin(null, post, "alice")).toBe(false);
  });
});
