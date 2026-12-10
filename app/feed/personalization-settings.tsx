import { ChevronDown, Info } from "lucide-react";
import { Cpu, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { clearLocalHistory, minimumViewedContent, readLocalHistory } from "./local-history";
import { inspectLocalModel, prepareLocalModel, type LocalModelAvailability } from "./local-ai";
import { localAiPath, personalizationChange, personalizationPath, readPersonalization, storePersonalization, type Personalization } from "./personalization";
import "./personalization-settings.css";

function useDeviceChoices(actor: string) {
  const [values, setValues] = useState<Personalization | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try { setValues(readPersonalization(window.localStorage, actor)); }
    catch { setNotice("Le stockage local est indisponible sur cet appareil."); }
  }, [actor]);
  function save(next: Personalization) {
    try {
      if (!storePersonalization(window.localStorage, actor, next)) throw Error("Stockage indisponible");
      setValues(next);
      setNotice("");
      window.dispatchEvent(new Event(personalizationChange));
    } catch { setNotice("Le réglage n’a pas pu être enregistré sur cet appareil."); }
  }
  function clear() {
    try {
      if (!clearLocalHistory(window.localStorage, actor)) throw Error("Stockage indisponible");
      setNotice("");
      window.dispatchEvent(new Event(personalizationChange));
      return true;
    } catch { setNotice("L’historique n’a pas pu être effacé sur cet appareil."); return false; }
  }
  return { values, save, notice, clear };
}

export function FeedPreferences({ actor }: { actor: string }) {
  const { values, save, notice, clear } = useDeviceChoices(actor);
  const [cleared, setCleared] = useState(false);
  const [views, setViews] = useState(0);
  useEffect(() => {
    try { setViews(readLocalHistory(window.localStorage, actor, Date.now()).length); }
    catch { setViews(0); }
  }, [actor]);
  return (
    <main className="member-feed feed-settings-page">
      <h1>Paramètres</h1>
      <h2>Fil d’actualité</h2>
      <p>Choisis si tu veux faire remonter certains sujets. Aucune publication autorisée n’est masquée.</p>
      <label className="feed-setting-toggle">
        <input type="checkbox" checked={values?.enabled ?? false} disabled={!values}
          onChange={event => { if (values) save({ ...values, enabled: event.target.checked }); setCleared(false); }} />
        <span>Personnaliser le fil</span>
      </label>
      <p>Après 10 contenus distincts consultés, les sujets proches de tes intérêts ou de ce que tu as regardé remontent.
        Les consultations restent sur cet appareil pendant 30 jours. Quand le réglage est désactivé, aucune nouvelle consultation n’est enregistrée.</p>
      {values?.enabled && <p>{views < minimumViewedContent
        ? `${views}/${minimumViewedContent} contenus distincts consultés. Le fil reste chronologique.`
        : "Le fil peut maintenant mettre tes sujets en avant."}</p>}
      <button type="button" className="button button-outline" disabled={!values} onClick={() => {
        if (clear()) { setCleared(true); setViews(0); }
      }}>Effacer l’historique sur cet appareil</button>
      {notice ? <p role="status">{notice}</p> : cleared ? <p role="status">Historique local effacé.</p> : null}
      <p><Link to={localAiPath}>Paramètres de l’intelligence artificielle</Link></p>
    </main>
  );
}

export function LocalAiPreferences({ actor }: { actor: string }) {
  const { values, save, notice } = useDeviceChoices(actor);
  const [availability, setAvailability] = useState<LocalModelAvailability | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [readyError, setReadyError] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => {
    let present = true;
    void inspectLocalModel(window).then(value => { if (present) setAvailability(value); });
    return () => { present = false; active.current?.abort(); };
  }, []);
  const compatible = availability !== null && availability !== "unavailable";
  const ready = availability === "available";
  async function download() {
    if (busy || !compatible || ready) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true); setProgress(0); setReadyError(false);
    const ok = await prepareLocalModel(window, controller.signal, setProgress);
    if (controller.signal.aborted) return;
    if (ok) setAvailability("available");
    else { setReadyError(true); setAvailability(await inspectLocalModel(window)); }
    setBusy(false);
  }
  return (
    <main className="member-feed feed-settings-page">
      <h1>Paramètres</h1>
      <h2>Intelligence artificielle</h2>
      <p>Facultative, uniquement sur cet appareil. Aucun service d’IA distant.</p>
      <div className="local-ai-model"><Cpu size={30} aria-hidden="true" /><div><h3>Gemini Nano</h3><p>Modèle intégré à Chrome</p></div></div>
      <p role="status">{availability === null ? "Vérification de la disponibilité…"
        : !compatible ? "Ce navigateur ou cet appareil ne propose pas l’API Prompt. NodeFriends reste utilisable sans IA."
        : ready ? "Modèle prêt" : busy ? (progress < 1 ? `Téléchargement : ${Math.round(progress * 100)} %` : "Préparation du modèle…")
        : availability === "downloading" ? "Téléchargement en cours dans le navigateur." : "Prêt à télécharger"}</p>
      <button className="button button-primary" type="button" disabled={!compatible || ready || busy} onClick={() => void download()}>
        <Download size={18} aria-hidden="true" /> Télécharger le modèle
      </button>
      {availability !== null && <details className="local-ai-conditions" key={compatible ? "compatible" : "unavailable"} open={!compatible}>
        <summary><Info size={20} aria-hidden="true" /> Conditions de compatibilité <ChevronDown size={20} className="conditions-chevron" aria-hidden="true" /></summary>
        <ul>
          <li>Navigateur : Chrome 148 ou ultérieur.</li>
          <li>Système : Windows 10/11, macOS 13+, Linux ou Chromebook Plus compatible.</li>
          <li>Espace libre : au moins 22 Go sur le volume du profil Chrome.</li>
          <li>GPU : plus de 4 Go de VRAM, ou processeur : au moins 16 Go de RAM et 4 cœurs.</li>
          <li>Connexion Internet non limitée pour le téléchargement initial.</li>
          <li>Chrome sur Android et iOS n’est pas pris en charge.</li>
        </ul>
        <a href="https://developer.chrome.com/docs/ai/prompt-api#review_the_hardware_requirements">Consulter les prérequis officiels</a>
      </details>}
      {readyError && <p role="status">Le modèle n’a pas pu être préparé. Le fil reste utilisable sans IA.</p>}
      <label className="feed-setting-toggle">
        <input type="checkbox" checked={values?.refine ?? false} disabled={!values || !ready || !values.enabled}
          onChange={event => { if (values) save({ ...values, refine: event.target.checked }); }} />
        <span>Affiner la mise en avant avec l’IA locale</span>
      </label>
      {values && !values.enabled && <p><Link to={personalizationPath}>Active d’abord la personnalisation du fil</Link>.</p>}
      {notice && <p role="status">{notice}</p>}
    </main>
  );
}
