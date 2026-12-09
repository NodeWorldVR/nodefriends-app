import { data, Form, Link, redirect } from "react-router";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/account-status";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const items = auth ? await auth.readSuspensions(request) : [];
  if (!items.length) return redirect("/", { headers: privateHeaders });
  return data({ items }, { headers: privateHeaders });
}

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });
export default function AccountStatus({ loaderData }: Route.ComponentProps) {
  return <main className="member-feed">
    <h1>Ton accès à NodeFriends est suspendu</h1>
    <p>Cette décision ne change pas ton accès à NodeWorld VR.</p>
    <ul>{loaderData.items.map((item, index) => <li key={index}>
      <strong>{item.suspendedUntil ? "Jusqu’au " + date.format(new Date(item.suspendedUntil)) + " (UTC)" : "Jusqu’à levée par l’équipe NodeFriends"}</strong>
      {item.decisionReason && <p>Motif : {item.decisionReason}</p>}
    </li>)}</ul>
    <Form method="post" action="/auth/logout"><button className="button button-outline" type="submit">Se déconnecter de NodeFriends</button></Form>
    <Link to="https://nodeworldvr.com">NodeWorld VR</Link>
  </main>;
}
