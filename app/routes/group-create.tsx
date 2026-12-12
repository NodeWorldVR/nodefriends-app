import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { GroupCover } from "../groups/group-cover";
import { createGroup, groupHeaders, groupSession } from "../groups/groups.server";
import { defaultGroupCover, parseGroupFields } from "../groups/groups";
import { boundedPhotoForm, inspectPhoto } from "../media/photo.server";
import type { Route } from "./+types/group-create";

const signIn = "/?next=%2Fgroupes%2Fcreer";
export function headers() { return groupHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  if (!await groupSession(request)) return redirect(signIn, { headers: groupHeaders });
  return data({}, { headers: groupHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const session = await groupSession(request);
  if (!session) return redirect(signIn, { headers: groupHeaders });
  const fail = (error: string, status = 400) => data({ error }, { status, headers: groupHeaders });
  if (request.method !== "POST" || !session.auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const raw = await boundedPhotoForm(request);
  if (!raw) return fail("Formulaire invalide ou trop volumineux.");
  const fields = parseGroupFields(raw);
  if (!fields) return fail("Indique un nom et choisis le type du groupe.");
  const files = raw.getAll("cover");
  if (files.length > 1) return fail("Ajoute une seule image de couverture.");
  const file = files[0];
  const absent = !file || file instanceof File && !file.name && file.size === 0;
  const photo = absent ? undefined : await inspectPhoto(file);
  if (photo === null) return fail("Choisis une image JPEG, PNG ou WebP valide, de 10 Mo maximum.");
  try {
    const id = await createGroup(session.viewer.userId, fields, photo);
    return redirect("/groupes/" + id, { headers: groupHeaders });
  } catch {
    return fail("La création du groupe n’a pas été confirmée.", 503);
  }
}

export default function GroupCreate({ actionData }: Route.ComponentProps) {
  const pending = useNavigation().state !== "idle";
  return <MemberNavigation>
    <main className="member-feed">
      <Link to="/groupes">Retour aux groupes</Link>
      <h1>Créer un groupe</h1>
      <Form method="post" encType="multipart/form-data" className="group-form">
        <label>Nom du groupe <input name="name" required /></label>
        <label>Description (facultative) <textarea name="description" rows={3} /></label>
        <label>Visibilité du groupe <select name="visibility" defaultValue="" required>
          <option value="" disabled>Choisir la visibilité</option>
          <option value="OPEN">Ouvert</option><option value="PRIVATE">Privé</option>
        </select></label>
        <label>Image de couverture (facultative)
          <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" aria-describedby="cover-help" />
        </label>
        <p id="cover-help">Sans image, une couverture neutre est utilisée. JPEG, PNG ou WebP, 10 Mo maximum.</p>
        <GroupCover src={defaultGroupCover} />
        {actionData?.error && <p role="alert">{actionData.error}</p>}
        <button type="submit" className="button button-primary" disabled={pending}>Créer le groupe</button>
      </Form>
    </main>
  </MemberNavigation>;
}
