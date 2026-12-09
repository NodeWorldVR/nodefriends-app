import { data, Form, Link, redirect, useNavigation } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { audienceLabels, defaultPublicationAudience, publicationInput } from "../publications/audience";
import { nodeWorldPublicationIdentity } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/publication-create";
import "./publication-create.css";

const privateHeaders = { "Cache-Control": "no-store" };
const createPath = "/publications/creer";

export function meta() { return [{ title: "Créer une publication · NodeFriends" }]; }
export function headers() { return privateHeaders; }

async function author(request: Request) {
  const runtime = configuredAuth() && getAuthRuntime();
  if (!runtime) throw redirect("/", { headers: privateHeaders });
  const session = await runtime.readNodeWorldIdentity(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(createPath), { headers: privateHeaders });
  return { runtime, session };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { runtime, session } = await author(request);
  const identity = await nodeWorldPublicationIdentity(runtime.nodeWorldApi, session, session.userId);
  return data({ author: identity.label }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const { runtime, session } = await author(request);
  if (request.method !== "POST" || !runtime.sameOrigin(request)) {
    return data({ error: "Action non autorisée." }, { status: 403, headers: privateHeaders });
  }
  const input = publicationInput(await request.formData());
  if (!input) {
    return data({ error: "Écris un texte et choisis une audience valide." }, { status: 400, headers: privateHeaders });
  }
  try {
    const db = getNodeFriendsDb();
    if (!db) throw new Error("Base indisponible");
    const post = await db.nodeFriendsPublication.create({
      data: { ...input, authorId: session.userId }, select: { id: true },
    });
    return redirect("/publications/" + post.id, { status: 303, headers: privateHeaders });
  } catch {
    return data({ error: "Impossible de confirmer la publication." }, { status: 503, headers: privateHeaders });
  }
}

export default function CreatePublication({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return (
    <MemberNavigation>
      <main className="member-feed publication-compose">
        <Link to="/fil">‹ Fil d’actualité</Link>
        <h1>Créer une publication</h1>
        <p>{loaderData.author}</p>
        <p><Link to="/bibliotheque-medias">Ma bibliothèque de médias</Link></p>
        <Form method="post">
          <label htmlFor="publication-audience">Audience</label>
          <select id="publication-audience" name="audience" defaultValue={defaultPublicationAudience}>
            <option value="FRIENDS">{audienceLabels.FRIENDS}</option>
            <option value="PUBLIC">{audienceLabels.PUBLIC}</option>
          </select>
          <label htmlFor="publication-body">Texte de la publication</label>
          <textarea id="publication-body" name="body" rows={8} required />
          {actionData?.error && <p role="alert">{actionData.error}</p>}
          <button type="submit" className="button button-primary" disabled={busy}>Publier</button>
        </Form>
      </main>
    </MemberNavigation>
  );
}
