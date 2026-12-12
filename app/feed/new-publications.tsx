import { useEffect, useState } from "react";
import { feedUpdateHref, type UpdateMode } from "./updates";

const checkEvery = 30_000;

export function NewPublications({ mode, since, ids }: { mode: UpdateMode; since: number; ids: readonly string[] }) {
  const href = feedUpdateHref(mode, since, ids);
  const [notice, setNotice] = useState<string | null>(null);
  const available = notice === href;

  useEffect(() => {
    let stopped = false, expired = false;
    let active: AbortController | null = null;
    let lastCheck = -Infinity;
    async function check() {
      if (stopped || expired || active || document.visibilityState !== "visible" || performance.now() - lastCheck < 2_000) return;
      lastCheck = performance.now();
      const request = new AbortController();
      active = request;
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]);
      try {
        const response = await fetch(href, { credentials: "same-origin", cache: "no-store", signal });
        if (stopped || request.signal.aborted) return;
        if (response.status === 401) expired = true;
        const result = response.ok ? await response.json() as { available?: unknown } : null;
        if (!stopped && !request.signal.aborted && document.visibilityState === "visible")
          setNotice(result?.available === true ? href : current => current === href ? null : current);
      } catch {
        if (!stopped && !request.signal.aborted) setNotice(current => current === href ? null : current);
      } finally {
        if (active === request) active = null;
      }
    }
    function onVisibility() {
      if (document.visibilityState === "hidden") active?.abort();
      else void check();
    }
    const timer = window.setInterval(check, checkEvery);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      active?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [href]);

  return <>
    <span className="feed-new-publications-status" aria-live="polite">{available ? "De nouvelles publications sont disponibles." : ""}</span>
    {available && <form method="get" action="/fil" className="feed-new-publications">
      {mode === "galerie" && <input type="hidden" name="mode" value={mode} />}
      <button className="button button-outline" type="submit">Nouvelles publications</button>
    </form>}
  </>;
}
