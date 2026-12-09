import { data, Form, Link, redirect, useNavigation } from "react-router";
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
