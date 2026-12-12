import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { publicationRemoveHref, publicationTrashPath } from "../publications/lifecycle";
import { ownEditablePublication, setPublicationRemoved } from "../publications/lifecycle.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-remove";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }
export async function loader({ request, params }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!viewer) return redirect("/?next=" + encodeURIComponent(publicationRemoveHref(params.id)), { headers: privateHeaders });
  const post = await ownEditablePublication(params.id, viewer.userId);
  if (!post) throw new Response("Publication introuvable.", { status: 404, headers: privateHeaders });
  return data({ id: post.id }, { headers: privateHeaders });
}
export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const fail = (error: string, status: number) => data({ error }, { status, headers: privateHeaders });
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  if (!viewer) return fail("Connecte-toi pour retirer la publication.", 401);
  if ((await request.formData()).get("intent") !== "remove") return fail("Confirme le retrait avant de continuer.", 400);
  if (!await setPublicationRemoved(viewer, params.id, true)) return fail("Cette publication ne peut plus être retirée.", 404);
  return redirect(publicationTrashPath, { status: 303, headers: privateHeaders });
}
export default function RemovePublication({ loaderData, actionData }: Route.ComponentProps) {
  return <MemberNavigation><main className="member-feed">
    <h1>Retirer la publication</h1>
    <p>Le post disparaîtra immédiatement, y compris via son ancien lien. Tu pourras le restaurer depuis la corbeille pendant 30 jours.</p>
    <p>Les fichiers originaux restent dans ta bibliothèque privée.</p>
    {actionData?.error && <p role="alert">{actionData.error}</p>}
    <Form method="post">
      <button className="button button-primary" name="intent" value="remove">Confirmer le retrait</button>{" "}
      <Link to={"/publications/" + loaderData.id}>Annuler</Link>
    </Form>
  </main></MemberNavigation>;
}
