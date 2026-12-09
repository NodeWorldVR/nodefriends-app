import { describe, expect, it } from "vitest";
import { draftExcerpt, resumeDraftHref } from "../app/publications/draft-list";

const draft = "ba63ead5-0798-444c-b4b2-fda4be556f16";
const group = "a39b7eee-1bb1-4909-8be8-8ba41174e67f";
describe("T-22.01 · reprendre un brouillon", () => {
  it("n’utilise que le composeur interne et conserve le groupe du brouillon", () => {
    expect(resumeDraftHref(draft.toUpperCase(), null)).toBe("/publications/creer?brouillon=" + draft);
    expect(resumeDraftHref(draft, group)).toBe("/publications/creer?brouillon=" + draft + "&groupe=" + group);
    expect(resumeDraftHref(draft, "https://not-nodefriends.example")).toBeNull();
    expect(resumeDraftHref("invalid", null)).toBeNull();
  });

  it("couvre l’absence de texte et l’extrait sans couper le point de code d’un emoji", () => {
    expect(draftExcerpt("  ")).toBe("Brouillon sans texte");
    expect(draftExcerpt("  Un post  ")).toBe("Un post");
    expect(draftExcerpt("a🌙bc", 2)).toBe("a🌙…");
  });
});
