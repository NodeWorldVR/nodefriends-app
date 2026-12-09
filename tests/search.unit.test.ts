import { describe, expect, it } from "vitest";
import { foldSearch, searchExcerpt, searchHref, searchPage, searchTab } from "../app/search/search";

describe("T-24 · recherche globale", () => {
  it("ignore casse et accents composés ou décomposés", () => {
    expect(foldSearch("CINÉMA ÉCÔLE")).toBe("cinema ecole");
    expect(foldSearch("e\u0301Te\u0301")).toBe("ete");
    expect(foldSearch("ÅNGSTRÖM")).toBe("angstrom");
  });
  it("conserve l’orthographe et les graphèmes dans l’extrait", () => {
    expect(searchExcerpt("🎬 le CINE\u0301MA italien", "cine")).toEqual({
      before: "🎬 le ", match: "CINE\u0301", after: "MA italien",
    });
    expect(searchExcerpt("a".repeat(90) + " Cinéma " + "b".repeat(90), "cine")?.before).toMatch(/^… /);
    expect(searchExcerpt("a".repeat(90) + " Cinéma " + "b".repeat(90), "cine")?.after).toMatch(/ …$/);
  });
  it("refuse un terme vide ou absent et borne un extrait très long", () => {
    expect(searchExcerpt("Médias", "")).toBeNull();
    expect(searchExcerpt("Médias", "films")).toBeNull();
    const excerpt = searchExcerpt("x".repeat(500), "x".repeat(500));
    expect(excerpt?.match).toHaveLength(72);
    expect(excerpt?.after.endsWith("…")).toBe(true);
  });
  it("sépare la saisie et les paramètres internes", () => {
    const href = searchHref("Ciné & q=z", "publications", 2);
    expect(href).toBe("/recherche?q=Cin%C3%A9+%26+q%3Dz&onglet=publications&page=2");
    expect(searchTab("../groupes")).toBe("membres");
    for (const invalid of ["1.5", "-2", "0", "1e9", "9999999999999999", null]) expect(searchPage(invalid)).toBe(1);
    expect(searchPage("2")).toBe(2);
  });
});
