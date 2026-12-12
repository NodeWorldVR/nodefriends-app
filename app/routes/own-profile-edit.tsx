import { useState } from "react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { boundedPhotoForm } from "../media/photo.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { editProfilePath, parseProfileEdit, type ProfileFields } from "../profiles/edit";
import { editOwnProfile, readEditableProfile } from "../profiles/edit.server";
import { ownProfilePath, profileCoverPath } from "../profiles/own-profile";
import type { Route } from "./+types/own-profile-edit";
import "../groups/groups.css";
import "../profiles/profile.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const signIn = "/?next=" + encodeURIComponent(editProfilePath);
export function headers() { return privateHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return redirect(signIn, { headers: privateHeaders });
  const result = await readEditableProfile(viewer.userId);
  if ((await auth.readNodeWorldIdentity(request))?.userId !== viewer.userId) return redirect(signIn, { headers: privateHeaders });
  return data(result, { headers: privateHeaders });
}
export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request))
    return data<{ error: string; fields?: ProfileFields }>({ error: "Action non autorisée." }, { status: 403, headers: privateHeaders });
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect(signIn, { headers: privateHeaders });
  const fail = (error: string, status = 400, fields?: ProfileFields) => data({ error, fields }, { status, headers: privateHeaders });
  const form = await boundedPhotoForm(request);
  if (!form) return fail("Formulaire invalide ou trop volumineux. Vérifie la taille de l’image.");
  const output = parseProfileEdit(form);
  if ("error" in output) return fail(output.error, 400, output.fields);
  const result = await editOwnProfile(viewer, output.fields, output.cover, request.signal);
  if (result === "saved") return redirect(ownProfilePath, { status: 303, headers: privateHeaders });
  if (result === "invalid-photo") return fail("Choisis un JPEG, PNG ou WebP valide, de 10 Mo maximum.", 400, output.fields);
  if (result === "missing-photo") return fail("Cette photo ne peut pas être utilisée comme couverture.", 400, output.fields);
  if (result === "forbidden") return fail("Tu n’as plus accès à cette action.", 403);
  return fail("La modification n’a pas pu être confirmée. Réessaie.", 503, output.fields);
}

export default function OwnProfileEdit({ loaderData, actionData }: Route.ComponentProps) {
  const [coverAction, setCoverAction] = useState("keep");
  const busy = useNavigation().state !== "idle";
  const values = actionData?.fields ?? loaderData.fields;
  return <MemberNavigation>
    <main className="member-feed own-profile">
      <Link to={ownProfilePath}>Retour au profil</Link>
      <h1>Modifier le profil</h1>
      <p>Le pseudo et l’avatar communs restent gérés par NodeWorld VR. Les informations ci-dessous appartiennent à ton profil NodeFriends.</p>
      <Form method="post" encType="multipart/form-data" className="group-form own-edit-form">
        <label>Nom d’affichage <input name="displayName" defaultValue={values.displayName ?? ""} /></label>
        <div className="own-edit-field"><label htmlFor="profile-bio">Bio</label><textarea id="profile-bio" name="bio" defaultValue={values.bio ?? ""} rows={4} /></div>
        <label>Ville <input name="city" defaultValue={values.city ?? ""} /></label>
        <div className="own-edit-field"><label htmlFor="profile-interests">Centres d’intérêt (un par ligne)</label><textarea id="profile-interests" name="interests" defaultValue={values.interests.join("\n")} rows={3} /></div>
        <fieldset>
          <legend>Couverture</legend>
          {loaderData.hasCover && <img className="own-edit-cover" src={profileCoverPath} alt="Couverture actuelle" />}
          <label><input type="radio" name="coverAction" value="keep" checked={coverAction === "keep"} onChange={() => setCoverAction("keep")} /> {loaderData.hasCover ? "Garder la couverture actuelle" : "Garder la couverture neutre"}</label>
          {loaderData.hasCover && <label><input type="radio" name="coverAction" value="remove" checked={coverAction === "remove"} onChange={() => setCoverAction("remove")} /> Retirer la couverture</label>}
          <label><input type="radio" name="coverAction" value="upload" checked={coverAction === "upload"} onChange={() => setCoverAction("upload")} /> Importer une image</label>
          <label><input type="radio" name="coverAction" value="library" checked={coverAction === "library"} onChange={() => setCoverAction("library")} /> Choisir dans ma bibliothèque</label>
          {coverAction === "upload" && <label>Image à importer
            <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" required />
          </label>}
          {coverAction === "library" && (loaderData.library.length ? <label>Photo de la bibliothèque
            <select name="photoId" required defaultValue=""><option value="" disabled>Choisir une photo</option>
              {loaderData.library.map(photo => <option value={photo.id} key={photo.id}>{photo.fileName}</option>)}
            </select></label> : <p>Aucune photo dans ta bibliothèque.</p>)}
          <p>JPEG, PNG ou WebP, 10 Mo maximum. En cas d’import, l’original rejoint ta bibliothèque privée. La couverture utilise une copie sans métadonnées de l’image.</p>
        </fieldset>
        {actionData?.error && <p role="alert">{actionData.error}</p>}
        <div className="own-actions">
          <button type="submit" className="button button-primary" disabled={busy || coverAction === "library" && !loaderData.library.length}>Enregistrer le profil</button>
          <Link className="button button-outline" to={ownProfilePath}>Annuler</Link>
        </div>
      </Form>
    </main>
  </MemberNavigation>;
}
