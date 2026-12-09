import { useState, type FormEvent } from "react";
import { data, Form, Link, redirect, useNavigation, useRevalidator } from "react-router";
import { uploadKinds, type UploadKind } from "../media/audio-video";
import { MemberNavigation } from "../member/navigation";
import { librarySession, listLibraryMedia, saveLibraryPhoto } from "../media/library.server";
import { inspectPhoto, singlePhotoForm } from "../media/photo.server";
import { configuredMediaStorage } from "../media/storage.server";
import type { Route } from "./+types/media-library";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const libraryPath = "/bibliotheque-medias";
const unavailable = () => redirect("/?next=" + encodeURIComponent(libraryPath), { headers: privateHeaders });

export function meta() { return [{ title: "Bibliothèque de médias · NodeFriends" }]; }
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await librarySession(request);
  if (!session) throw unavailable();
  try {
    return data({
      media: await listLibraryMedia(session.ownerId), uploadAvailable: Boolean(configuredMediaStorage()),
    }, { headers: privateHeaders });
  } catch {
    throw new Response("Bibliothèque momentanément indisponible.", { status: 503, headers: privateHeaders });
  }
}

export async function action({ request }: Route.ActionArgs) {
  const session = await librarySession(request);
  if (!session) throw unavailable();
  const outcome = (message: string, status = 200) =>
    data({ message, ok: status < 400 }, { status, headers: privateHeaders });
  if (request.method !== "POST" || !session.auth.sameOrigin(request)) return outcome("Ajout non autorisé.", 403);
  if (!configuredMediaStorage()) return outcome("Stockage média non configuré.", 503);
  const photo = await inspectPhoto(await singlePhotoForm(request));
  if (!photo) return outcome("Choisis une photo JPEG, PNG ou WebP valide, de 10 Mo maximum.", 400);
  try {
    await saveLibraryPhoto(session.ownerId, photo);
    return outcome("Photo ajoutée à ta bibliothèque privée.");
  } catch {
    return outcome("Impossible de confirmer l’ajout de la photo.", 503);
  }
}

function ImportAudioVideo() {
  const [kind, setKind] = useState<UploadKind>("musique");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const { revalidate } = useRevalidator();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("fichier");
    if (busy || !(file instanceof File) || !file.size) return;
    if (file.size > uploadKinds[kind].bytes) {
      setResult({ ok: false, message: uploadKinds[kind].help });
      return;
    }
    setBusy(true);
    setResult(undefined);
    try {
      const response = await fetch("/bibliotheque-medias/import-audio-video?type=" + kind, {
        method: "POST", credentials: "same-origin", body: file,
        headers: { "Content-Type": "application/octet-stream", "X-NodeFriends-File": encodeURIComponent(file.name) },
      });
      const reply: { message?: string } = await response.json();
      setResult({ ok: response.ok, message: reply.message ?? "L’import n’a pas été confirmé." });
      if (response.ok) {
        form.reset();
        setKind("musique");
        void revalidate();
      }
    } catch {
      setResult({ ok: false, message: "L’import n’a pas été confirmé." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Ajouter de la musique ou une vidéo</h2>
      <label htmlFor="library-kind">Type de média</label>
      <select id="library-kind" value={kind} onChange={event => setKind(event.target.value as UploadKind)} disabled={busy}>
        {Object.entries(uploadKinds).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
      </select>
      <label htmlFor="library-av">Fichier audio ou vidéo</label>
      <input id="library-av" name="fichier" type="file" accept={uploadKinds[kind].accept} aria-describedby="library-av-help" required disabled={busy} />
      <p id="library-av-help">{uploadKinds[kind].help}</p>
      <button type="submit" className="button button-primary" disabled={busy}>{busy ? "Import en cours…" : "Importer ce média"}</button>
      {result && <p role={result.ok ? "status" : "alert"}>{result.message}</p>}
    </form>
  );
}

export default function MediaLibrary({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return (
    <MemberNavigation>
      <main className="member-feed publication-compose">
        <Link to="/publications/creer">‹ Créer une publication</Link>
        <h1>Bibliothèque de médias</h1>
        <p>Cette bibliothèque est privée : tu es la seule personne à y avoir accès.</p>
        {loaderData.uploadAvailable ? (
          <Form method="post" encType="multipart/form-data">
            <label htmlFor="library-photo">Ajouter une photo</label>
            <input id="library-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
            <button type="submit" className="button button-primary" disabled={busy}>Ajouter à ma bibliothèque</button>
          </Form>
        ) : <p>L’ajout est indisponible tant que le stockage n’est pas configuré.</p>}
        {actionData && <p role={actionData.ok ? "status" : "alert"}>{actionData.message}</p>}
        {loaderData.uploadAvailable && <ImportAudioVideo />}
        <h2>Mes médias</h2>
        {loaderData.media.length ? (
          <ul>{loaderData.media.map(media => <li key={media.id}>
            <a href={"/bibliotheque-medias/" + media.id}>{media.fileName}</a>
          </li>)}</ul>
        ) : <p>Aucun média dans ta bibliothèque.</p>}
      </main>
    </MemberNavigation>
  );
}
