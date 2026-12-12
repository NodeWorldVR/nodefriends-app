import { data, redirect } from "react-router";
import { LocalAiPreferences } from "../feed/personalization-settings";
import { localAiPath } from "../feed/personalization";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import type { Route } from "./+types/local-ai-settings";

export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Intelligence artificielle locale · NodeFriends" }]; }
export async function loader({ request }: Route.LoaderArgs) {
  if (process.env.NODEFRIENDS_FEED_PERSONALIZATION !== "1") throw new Response("Page introuvable.", { status: 404 });
  const session = await messengerSession(request);
  if (!session) throw redirect("/?next=" + encodeURIComponent(localAiPath), { headers: messengerHeaders });
  return data({ actor: session.viewer.userId }, { headers: messengerHeaders });
}
export default function Page({ loaderData }: Route.ComponentProps) {
  return <MemberNavigation><LocalAiPreferences key={loaderData.actor} actor={loaderData.actor} /></MemberNavigation>;
}
