import { useId, useState } from "react";
import { captionLanguage, maxAltLength, maxCaptionBytes, maxCaptionTracks, maxTranscriptLength, normalizeVtt, type MediaAlternative } from "./alternatives";
import type { MediaKind } from "./media";

type Choice = { id: string; kind: MediaKind; fileName: string };
export function AlternativeEditor({ asset, value, change }: {
  asset: Choice; value: MediaAlternative | undefined; change(update: (value: MediaAlternative) => MediaAlternative): void;
}) {
  const name = asset.fileName;
  const [language, setLanguage] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const inputId = useId();
  if (asset.kind === "PHOTO") return <label className="media-alternative-field">Texte alternatif pour {name}
    <input value={value?.alt ?? ""} maxLength={maxAltLength} onChange={event => {
      const alt = event.currentTarget.value; change(previous => ({ ...previous, alt }));
    }} />
  </label>;
  if (asset.kind === "MUSIC") return <label className="media-alternative-field">Transcription pour {name}
    <textarea rows={4} value={value?.transcript ?? ""} maxLength={maxTranscriptLength} onChange={event => {
      const transcript = event.currentTarget.value; change(previous => ({ ...previous, transcript }));
    }} />
  </label>;
  const tracks = value?.tracks ?? [];
  async function importTrack(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file || reading) return;
    const canonical = captionLanguage(language.trim());
    if (!canonical) { setError("Indique la langue de la piste (par exemple fr ou en)."); return; }
    if (!/\.vtt$/i.test(file.name) || file.size > maxCaptionBytes) { setError("Choisis un fichier .vtt de 128 Kio maximum."); return; }
    if (tracks.some(track => track.language === canonical)) { setError("Cette langue a déjà une piste. Retire-la avant de la remplacer."); return; }
    if (tracks.length >= maxCaptionTracks) { setError("Cinq pistes au maximum."); return; }
    setReading(true); setError("");
    try {
      const vtt = normalizeVtt(new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()));
      if (!vtt) { setError("Ce fichier WebVTT ne peut pas être lu. Vérifie ses sous-titres et ses repères temporels."); return; }
      change(previous => {
        const current = previous.tracks ?? [];
        return current.length >= maxCaptionTracks || current.some(track => track.language === canonical) ? previous :
          { ...previous, tracks: [...current, { language: canonical, vtt }] };
      });
      setLanguage("");
    } catch { setError("Impossible de lire ce fichier WebVTT."); }
    finally { setReading(false); }
  }
  return <fieldset className="media-alternative-field">
    <legend>Sous-titres pour {name}</legend>
    {tracks.length > 0 && <ul aria-label="Pistes ajoutées">{tracks.map(track => <li key={track.language}>
      <span>{track.language}</span> <button className="button button-outline" type="button" onClick={() =>
        change(previous => ({ ...previous, tracks: (previous.tracks ?? []).filter(entry => entry.language !== track.language) }))
      }>Retirer la piste {track.language}</button>
    </li>)}</ul>}
    {tracks.length < maxCaptionTracks && <>
      <label htmlFor={inputId + "-lang"}>Langue des sous-titres</label>
      <input id={inputId + "-lang"} value={language} maxLength={60} placeholder="fr" disabled={reading} onChange={event => setLanguage(event.currentTarget.value)} />
      <label htmlFor={inputId}>Importer un fichier WebVTT</label>
      <input id={inputId} type="file" accept=".vtt,text/vtt" disabled={reading} onChange={event => void importTrack(event.currentTarget)} />
    </>}
    {error && <p role="alert">{error}</p>}
  </fieldset>;
}

export function needsAlternative(kind: MediaKind, value?: MediaAlternative) {
  return kind === "PHOTO" ? !value?.alt?.trim() : kind === "MUSIC" ? !value?.transcript?.trim() : !value?.tracks?.length;
}
