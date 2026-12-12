import { describe, expect, it } from "vitest";
import { draftDeletionInput, draftExcerpt, draftListHref, resumeDraftHref } from "../app/publications/draft-list";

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

  it("encode une confirmation dans la liste et ignore les cibles non valides", () => {
    expect(draftListHref(null, draft)).toBe("/publications/brouillons?supprimer=" + draft);
    expect(draftListHref("https://not-nodefriends.example", draft)).toBe("/publications/brouillons?supprimer=" + draft);
  });

  it("exige un seul ordre explicite et une version UTC canonique", () => {
    const form = new FormData();
    const version = "2026-12-09T08:13:24.502Z";
    form.set("intent", "delete-draft");
    form.set("version", version);
    expect(draftDeletionInput([draft], form)).toEqual({ id: draft, updatedAt: new Date(version) });
    expect(draftDeletionInput([], form)).toBeNull();
    expect(draftDeletionInput([draft, draft], form)).toBeNull();
    form.append("version", version);
    expect(draftDeletionInput([draft], form)).toBeNull();
    form.set("version", "2026-02-31T08:13:24.500Z");
    expect(draftDeletionInput([draft], form)).toBeNull();
    form.set("version", version);
    form.set("intent", "preview");
    expect(draftDeletionInput([draft], form)).toBeNull();
  });
});
