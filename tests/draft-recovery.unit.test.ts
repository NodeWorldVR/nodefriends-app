import { describe, expect, it } from "vitest";
import { commentDraftKey, draftActorField, draftActorMatches, draftValues, retainedSelection } from "../app/recovery/drafts";

describe("T-32.02 · reprise limitée à la rédaction", () => {
  const first = "d1078eda-2277-4a81-971b-eb211844b2a1";
  const second = "1129cc2b-e6b4-4bd6-aa31-99a337ad33e3";
  it("ne copie ni l’aperçu ni la signature de confirmation d’un signalement", () => {
    const form = new FormData();
    for (const [name, value] of [["details","Mon texte"], ["reason","spam"], ["context",first], ["context",second], ["context",first],
      ["signature","ancien"], ["excerpt","secret"], ["intent","send"]]) form.append(name, value);
    expect(draftValues("report", form)).toEqual({ details:"Mon texte", reason:"spam", context:[first, second], submission: undefined });
    expect(retainedSelection([first, second], [second])).toEqual([second]);
  });
  it("ne laisse pas un formulaire lié à un compte être envoyé par un autre", () => {
    const form = new FormData();
    expect(draftActorMatches(form, first)).toBe(true);
    form.append(draftActorField, first);
    expect(draftActorMatches(form, first)).toBe(true);
    expect(draftActorMatches(form, second)).toBe(false);
    form.append(draftActorField, first);
    expect(draftActorMatches(form, first)).toBe(false);
  });
  it("sépare la réponse, l’édition et le commentaire principal", () => {
    expect(new Set([commentDraftKey(first), commentDraftKey(first, second), commentDraftKey(first, undefined, second)]).size).toBe(3);
  });
});
