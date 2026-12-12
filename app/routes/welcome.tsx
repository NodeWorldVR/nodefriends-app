import { data, Form, redirect } from "react-router";
import { nodeFriendsSessionCookie, readOpaqueCookie } from "../sessions/cookies.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { sessionHashForToken } from "../sessions/renewable-store.server";
import { FEED_PATH, WELCOME_PATH, parseWelcomeChoice } from "../sessions/return-path";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/welcome";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Bienvenue sur NodeFriends" }]; }

async function welcomeSession(request: Request) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth) throw redirect("/", { headers: privateHeaders });
  const viewer = await auth.readNodeWorldIdentity(request);
  const tokenHash = sessionHashForToken(await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie")));
  if (!viewer || !tokenHash) throw await auth.protectedFeed(request) ?? redirect("/", { headers: privateHeaders });
  const db = getNodeFriendsDb()!;
  const scope = { tokenHash, userId: viewer.userId };
  const row = await db.nodeFriendsSession.findFirst({ where: scope, select: { welcomeDestination: true } });
  if (!row?.welcomeDestination) throw redirect(FEED_PATH, { headers: privateHeaders });
  return { auth, viewer, db, scope, requested: row.welcomeDestination };
}

export async function loader({ request }: Route.LoaderArgs) {
  const { auth, viewer, requested } = await welcomeSession(request);
  const target = await auth.resolveReturnPath(requested, viewer);
  return data({ canResume: target !== FEED_PATH }, { headers: privateHeaders });
}

export async function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request))
    return new Response("Action non autorisée.", { status: 403, headers: privateHeaders });
  const { viewer, db, scope, requested } = await welcomeSession(request);
  const choice = parseWelcomeChoice(await request.formData());
  if (!choice)
    return new Response("Destination inconnue.", { status: 400, headers: privateHeaders });
  const target = choice === "resume" ? await auth.resolveReturnPath(requested, viewer) : FEED_PATH;
  const { count } = await db.nodeFriendsSession.updateMany({
    where: { ...scope, welcomeDestination: requested }, data: { welcomeDestination: null },
  });
  return redirect(count ? target : FEED_PATH, { status: 303, headers: privateHeaders });
}

export default function Welcome({ loaderData }: Route.ComponentProps) {
  return (
    <div className="public-page">
      <main className="hero welcome-page">
        <h1>Bienvenue sur <span>NodeFriends</span></h1>
        <p>Ton compte NodeWorld VR te donne accès à la bêta NodeFriends sur invitation.</p>
        <Form method="post" action={WELCOME_PATH} className="welcome-actions">
          <button type="submit" className="button button-primary" name="destination" value="feed">Aller au fil d’actualité</button>
          {loaderData.canResume && <button type="submit" className="button button-outline" name="destination" value="resume">Reprendre le lien</button>}
        </Form>
      </main>
    </div>
  );
}
