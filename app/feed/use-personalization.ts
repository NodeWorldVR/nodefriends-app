import { useEffect, useMemo, useState } from "react";
import { useRouteLoaderData } from "react-router";
import { localHistoryKey, readLocalHistory, enoughViewedContent, storeViewedContent, type ViewedContent } from "./local-history";
import { meaningfulTopics, personalFeedOrder, personalizationChange, preferenceTopics, readPersonalization, type Personalization } from "./personalization";
import { reorderEligible, suggestLocalOrder } from "./local-ai";

type Root = { actor: string | null | undefined; feedPersonalizationEnabled?: boolean };
type RankingSnapshot = { actor: string; entryKey: string; prefs: Personalization; history: ViewedContent[]; now: number };
const emptyViewed: ViewedContent[] = [];
const noInterests: string[] = [];
const noChoice = { enabled: false, refine: false };

export function useFeedPersonalizationScope() {
  const root = useRouteLoaderData<Root>("root");
  return root?.feedPersonalizationEnabled ? root.actor ?? null : null;
}

function readChoices(actor: string | null) {
  try { return actor ? readPersonalization(window.localStorage, actor) : noChoice; } catch { return noChoice; }
}

export function observeViewedContent(actor: string | null, id: string, body: string) {
  if (!actor || !readChoices(actor).enabled) return;
  try {
    const now = Date.now();
    storeViewedContent(window.localStorage, actor, { id, viewedAt: now, topics: meaningfulTopics(body) }, now);
  } catch { /* Blocked local storage must not interrupt reading. */ }
}

export function usePersonalizedFeed<T extends { id: string; body: string }>(
  eligible: readonly T[], interests: readonly string[] | undefined, actor: string | null, entryKey: string,
) {
  const [snapshot, setSnapshot] = useState<RankingSnapshot | null>(null);
  const [modelOrder, setModelOrder] = useState<{ source: RankingSnapshot; ids: string[] } | null>(null);
  useEffect(() => {
    const read = () => {
      setModelOrder(null);
      if (!actor) { setSnapshot(null); return; }
      const now = Date.now(), prefs = readChoices(actor);
      let history = emptyViewed;
      try {
        const retained = readLocalHistory(window.localStorage, actor, now);
        if (prefs.enabled) history = retained;
      } catch { /* Storage blocked. */ }
      setSnapshot({ actor, entryKey, prefs, history, now });
    };
    read();
    const historyKey = actor ? localHistoryKey(actor) : null;
    const onStorage = (event: StorageEvent) => {
      if (!historyKey) return;
      // Ignore ordinary consultation events in other tabs to avoid moving the existing feed.
      // An explicit deletion (or full storage clear) has to discard the current ranking.
      if (event.key === null || event.key === historyKey + ":choices" ||
          (event.key === historyKey && event.newValue === null)) read();
    };
    window.addEventListener(personalizationChange, read);
    window.addEventListener("storage", onStorage);
    return () => { window.removeEventListener(personalizationChange, read); window.removeEventListener("storage", onStorage); };
  }, [actor, entryKey]);

  const current = snapshot?.actor === actor && snapshot?.entryKey === entryKey ? snapshot : null;
  const modelEnabled = Boolean(current?.prefs.enabled && current.prefs.refine && enoughViewedContent(current.history, current.now));
  const interestsNow = interests ?? noInterests;
  const ranked = useMemo(() => current?.prefs.enabled
    ? personalFeedOrder(eligible, interestsNow, current.history, current.now) : eligible,
  [current, eligible, interestsNow]);

  useEffect(() => {
    if (!current || !modelEnabled) return;
    const abort = new AbortController();
    // Do not reshuffle beneath a reader who has started interacting with this page.
    const stop = () => abort.abort();
    for (const event of ["pointerdown", "keydown", "scroll"] as const) window.addEventListener(event, stop, { capture: true, once: true });
    const deadline = window.setTimeout(stop, 2500);
    const topics = preferenceTopics(interestsNow, current.history);
    void suggestLocalOrder(window, topics, ranked.map(item => ({ id: item.id, topics: meaningfulTopics(item.body) })), abort.signal).then(result => {
      if (result && !abort.signal.aborted) setModelOrder({ source: current, ids: result });
    }).catch(() => {});
    return () => {
      stop();
      window.clearTimeout(deadline);
      for (const event of ["pointerdown", "keydown", "scroll"] as const) window.removeEventListener(event, stop, true);
    };
  }, [current, modelEnabled, interestsNow, ranked]);

  if (!modelEnabled || modelOrder?.source !== current) return ranked;
  return reorderEligible(ranked, modelOrder.ids);
}
