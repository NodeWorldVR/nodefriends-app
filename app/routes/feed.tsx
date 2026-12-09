import { Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/feed";

export function headers() {
  return { "Cache-Control": "no-store" };
}

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) return redirect("/");
  const gate = await auth.protectedFeed(request);
  if (gate) throw gate;
  return null;
}

export default function FeedAccess() {
  return (
    <MemberNavigation>
      <main className="member-feed">
        <h1>Fil d’actualité</h1>
        <p>Tu es connecté à NodeFriends. Le fil n’est pas encore disponible dans ce lot.</p>
        <p><Link className="button button-primary" to="/publications/creer">Créer une publication</Link></p>
        <Form method="post" action="/auth/logout">
          <button type="submit" className="button button-outline">Se déconnecter</button>
        </Form>
      </main>
    </MemberNavigation>
  );
}
