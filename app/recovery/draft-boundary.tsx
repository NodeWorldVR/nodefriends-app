import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { draftActorField, draftSessionPath, draftValues, isDraftKind, type Draft } from "./drafts";

const Recovery = createContext<{ draft: Pick<Draft, "key" | "values"> | null; clear(key: string): void; markUncertain(key: string, value: boolean): void }>({ draft: null, clear() {}, markUncertain() {} });
export function useClearDraft() { return useContext(Recovery).clear; }
export function useMarkUncertainDraft() { return useContext(Recovery).markUncertain; }
export function useRestoredDraft(key: string) {
  const { draft } = useContext(Recovery);
  return draft?.key === key ? draft.values : undefined;
}

async function currentActor() {
  const response = await fetch(draftSessionPath, { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(5_000) });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Session indisponible.");
  const json = await response.json() as { actor?: unknown };
  if (typeof json.actor !== "string") throw new Error("Session indisponible.");
  return json.actor;
}

export function DraftBoundary({ actor, children }: { actor: string | null | undefined; children: ReactNode }) {
  const location = useLocation();
  const path = location.pathname + location.search;
  const navigate = useNavigate();
  const latest = useRef<Draft | null>(null);
  const allow = useRef<HTMLFormElement | null>(null);
  const checking = useRef(false);
  const [expired, setExpired] = useState<Draft | null>(null);
  const [restored, setRestored] = useState<Draft | null>(null);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  const clear = useCallback((key: string) => {
    if (latest.current?.key === key) latest.current = null;
    setRestored(value => value?.key === key ? null : value);
    setNotice("");
  }, []);
  const markUncertain = useCallback((key: string, value: boolean) => {
    if (latest.current?.key === key) latest.current.values.uncertain = value;
  }, []);
  const discardForOtherAccount = useCallback(() => {
    latest.current = null; setRestored(null); setExpired(null);
    setNotice("La saisie a été effacée : un autre compte est connecté.");
    void navigate("/fil", { replace: true });
  }, [navigate]);

  function inspect(form: HTMLFormElement | null) {
    if (!form || !actor || !isDraftKind(form.dataset.draftKind) || !form.dataset.draftKey) return null;
    const draft: Draft = { actor, path, key: form.dataset.draftKey, values: draftValues(form.dataset.draftKind, new FormData(form)) };
    if (latest.current?.key === draft.key && latest.current.values.uncertain &&
        (form.dataset.draftKind === "message" || (draft.values.submission && draft.values.submission === latest.current.values.submission))) {
      draft.values.uncertain = true;
    }
    latest.current = draft;
    return draft;
  }

  useEffect(() => {
    // Indisponibilité temporaire : aucune confirmation de déconnexion ou de compte différent.
    if (actor === undefined) return;
    if (actor && latest.current && actor !== latest.current.actor) discardForOtherAccount();
    else if (actor === null && latest.current && !expired) setExpired(latest.current);
    else if (latest.current && path !== latest.current.path && !expired) latest.current = null;
    if (restored && (restored.actor !== actor || restored.path !== path)) setRestored(null);
  }, [actor, path, expired, restored, discardForOtherAccount]);

  useEffect(() => { if (expired) heading.current?.focus(); }, [expired]);
  useEffect(() => {
    if (!actor || expired) return;
    let active = true;
    const verify = async () => {
      const draft = latest.current;
      if (!draft || draft.path !== path || document.visibilityState === "hidden") return;
      try {
        const owner = await currentActor();
        if (active && latest.current && latest.current.path === path && owner !== draft.actor) {
          if (owner) discardForOtherAccount();
          else setExpired(latest.current);
        }
      } catch { /* Une panne réseau n’est pas assimilée à une expiration. */ }
    };
    const timer = setInterval(() => { void verify(); }, 15_000);
    const onFocus = () => { void verify(); };
    window.addEventListener("focus", onFocus);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, [actor, expired, path, discardForOtherAccount]);

  function submit(event: FormEvent<HTMLDivElement>) {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form || event.defaultPrevented) return;
    if (form === allow.current) { allow.current = null; return; }
    if (new URL(form.action, window.location.href).pathname === "/auth/logout") {
      latest.current = null; setRestored(null); return;
    }
    const draft = inspect(form);
    if (!draft) return;
    event.preventDefault();
    event.stopPropagation();
    if (checking.current) return;
    checking.current = true;
    setNotice("");
    const button = (event.nativeEvent as SubmitEvent).submitter;
    void currentActor().then(owner => {
      if (!form.isConnected) return;
      if (owner !== draft.actor) { if (owner) discardForOtherAccount(); else setExpired(draft); return; }
      const found = form.elements.namedItem(draftActorField);
      const input = found instanceof HTMLInputElement ? found : document.createElement("input");
      if (!input.isConnected) {
        input.type = "hidden"; input.name = draftActorField;
        form.appendChild(input);
      }
      input.value = owner;
      if (form.dataset.draftKind === "message" && latest.current === draft) draft.values.uncertain = true;
      allow.current = form;
      form.requestSubmit(button instanceof HTMLButtonElement || button instanceof HTMLInputElement ? button : undefined);
      allow.current = null;
    }, () => { if (form.isConnected) setNotice("Impossible de vérifier ta session. Rien n’a été envoyé. Réessaie."); })
      .finally(() => { checking.current = false; });
  }

  async function resume() {
    if (!expired || checking.current) return;
    const draft = expired;
    checking.current = true; setNotice("");
    try {
      const owner = await currentActor();
      if (!owner) { setNotice("La connexion n’est pas encore rétablie."); return; }
      if (owner !== draft.actor) {
        latest.current = null; setRestored(null);
        await navigate("/fil", { replace: true });
        setExpired(null);
        setNotice("La saisie a été effacée : un autre compte est connecté.");
        return;
      }
      // Recharger les droits et les formulaires avant de remettre les seules valeurs autorisées.
      latest.current = null;
      await navigate(draft.path, { replace: true });
      latest.current = draft;
      setRestored(draft);
      setExpired(null);
      setNotice("Saisie reprise. Vérifie-la avant de l’envoyer.");
    } catch { setNotice("Impossible de vérifier ta connexion. Réessaie."); }
    finally { checking.current = false; }
  }

  if (expired) return <main className="member-feed">
    <h1 tabIndex={-1} ref={heading}>Reprendre ta rédaction</h1>
    <p>Reconnecte-toi au même compte dans un autre onglet et reviens ici. Ta saisie reste uniquement dans cet onglet et rien ne sera envoyé automatiquement.</p>
    <p><a href="/auth/start" target="_blank" rel="noopener noreferrer" className="button button-primary">Se reconnecter (nouvel onglet)</a></p>
    <button className="button button-outline" type="button" onClick={() => void resume()}>Reprendre ma rédaction</button>
    <button className="button button-outline" type="button" onClick={() => {
      latest.current = null; setRestored(null); setExpired(null); setNotice(""); void navigate("/", { replace: true });
    }}>Abandonner la saisie</button>
    {notice && <p role="status">{notice}</p>}
  </main>;

  return <Recovery.Provider value={{ draft: restored?.path === path && restored.actor === actor ? restored : null, clear, markUncertain }}>
    <div onSubmitCapture={submit} onClickCapture={event => {
      const button = event.target instanceof Element ? event.target.closest("button[type=button]") : null;
      const form = button?.closest("form[data-draft-kind=publication]");
      // Les boutons de sélection changent les champs cachés après le rendu React.
      if (form instanceof HTMLFormElement) requestAnimationFrame(() => { if (form.isConnected) inspect(form); });
    }} onInputCapture={event => {
      if (event.target instanceof HTMLElement) inspect(event.target.closest("form"));
    }} onChangeCapture={event => {
      if (event.target instanceof HTMLElement) inspect(event.target.closest("form"));
    }}>
      {notice && <p role="status">{notice}</p>}{children}
    </div>
  </Recovery.Provider>;
}
