import { describe, expect, it, vi } from "vitest";
import { inspectLocalModel, prepareLocalModel, reorderEligible } from "../app/feed/local-ai";

describe("adaptateur local Prompt API", () => {
  it("n’instancie pas de modèle lors d’une vérification de disponibilité", async () => {
    const create = vi.fn();
    const scope = { isSecureContext: true, LanguageModel: { availability: async () => "downloadable", create } };
    expect(await inspectLocalModel(scope)).toBe("downloadable");
    expect(await inspectLocalModel({ ...scope, isSecureContext: false })).toBe("unavailable");
    expect(await inspectLocalModel({})).toBe("unavailable");
    expect(create).not.toHaveBeenCalled();
  });

  it("attend la création de la session indépendamment du taux de téléchargement", async () => {
    const eventTarget = new EventTarget(), progress = vi.fn(), destroy = vi.fn();
    let ready: () => void = () => { throw Error("create non appelé"); };
    let finished = false;
    const scope = { isSecureContext: true, LanguageModel: {
      availability: async () => "downloading",
      create: ({ monitor }: { monitor(eventTarget: EventTarget): void }) => {
        monitor(eventTarget);
        return new Promise(resolve => { ready = () => resolve({ destroy }); });
      },
    } };
    const prepare = prepareLocalModel(scope, new AbortController().signal, progress).then(ok => { finished = ok; return ok; });
    eventTarget.dispatchEvent(Object.assign(new Event("downloadprogress"), { loaded: 1 }));
    expect(progress).toHaveBeenCalledWith(1);
    expect(finished).toBe(false);
    ready();
    expect(await prepare).toBe(true);
    expect(destroy).toHaveBeenCalledOnce();
  });

  it("retombe sur un état indisponible en cas de refus, sans autre service", async () => {
    const create = vi.fn().mockRejectedValue(new Error("restreint"));
    const scope = { isSecureContext: true, LanguageModel: { availability: async () => { throw Error("restreint"); }, create } };
    expect(await inspectLocalModel(scope)).toBe("unavailable");
    expect(await prepareLocalModel(scope, new AbortController().signal, vi.fn())).toBe(false);
  });

  it("n’ajoute, ne duplique et ne retire aucune publication", () => {
    const cards = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    expect(reorderEligible(cards, ["c", "hors-audience", "c", "b", null])).toEqual([cards[2], cards[1], cards[0], cards[3]]);
    expect(reorderEligible(cards, "json invalide")).toEqual(cards);
    expect(reorderEligible(cards, [])).toEqual(cards);
  });
});
