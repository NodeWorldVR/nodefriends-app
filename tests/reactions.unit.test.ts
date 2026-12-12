import { describe, expect, it } from "vitest";
import { emptyReactionSummary, parseReactionChoice, reactionPalette } from "../app/publications/reactions";

describe("Réactions aux publications", () => {
  it("n’accepte que les six réactions validées", () => {
    expect(reactionPalette.map(choice => choice.label)).toEqual(["J’adore", "J’aime", "Haha", "Waouh", "Triste", "En colère"]);
    expect(reactionPalette.map(choice => parseReactionChoice(choice.kind))).toEqual(["LOVE", "LIKE", "HAHA", "WOW", "SAD", "ANGRY"]);
    for (const invalid of ["love", "💡", "", null, {}, undefined]) expect(parseReactionChoice(invalid)).toBeUndefined();
  });

  it("distingue la suppression explicite d’une valeur invalide", () => {
    expect(parseReactionChoice("remove")).toBeNull();
    expect(parseReactionChoice("delete")).toBeUndefined();
    expect(emptyReactionSummary).toEqual({ total: 0, own: null });
  });
});
