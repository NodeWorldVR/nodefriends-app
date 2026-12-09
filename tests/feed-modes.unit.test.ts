import { describe, expect, it } from "vitest";
import { feedModes, personalFeedAuthors, resolveFeedMode } from "../app/feed/modes";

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
