import { MemberAccount } from "./member/visual-components";
import { miniProfile } from "./profiles/public-profile.server";
import { FEED_PATH } from "./sessions/return-path";
import { verifyPendingMentions } from "./notifications/mentions.server";
import { DraftBoundary } from "./recovery/draft-boundary";
import { defaultAppearance } from "./appearance/preferences";
import { readAppearance } from "./appearance/preferences.server";
import { data, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useRouteLoaderData } from "react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { messengerHeaders, messengerSession } from "./messages/messenger.server";
import { unreadCount } from "./notifications/read.server";
import { messengerChanged, UnreadAlerts, unreadChanged } from "./notifications/live";
import { nodeFriendsSessionCookie, readOpaqueCookie } from "./sessions/cookies.server";
import type { Route } from "./+types/root";
import "./app.css";
import "./appearance/palette.css";

export function Layout({ children }: { children: ReactNode }) {
  const appearance = useRouteLoaderData<typeof loader>("root")?.appearance ?? defaultAppearance;
  return (
    <html lang="fr" data-theme={appearance.appearanceTheme} data-text-size={appearance.appearanceText}
      data-feed-density={appearance.appearanceDensity} data-motion={appearance.appearanceReduceMotion ? "reduce" : "system"}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export async function loader({ request }: Route.LoaderArgs) {
  const feedPersonalizationEnabled = process.env.NODEFRIENDS_FEED_PERSONALIZATION === "1";
  const fallback = { memberProfile: null, live: false, unread: 0, actor: null, appearance: defaultAppearance, feedPersonalizationEnabled };
  const hasCookie = await readOpaqueCookie(nodeFriendsSessionCookie, request.headers.get("Cookie"));
  if (!hasCookie) return fallback;
  try {
    const session = await messengerSession(request);
    if (session) await verifyPendingMentions(session).catch(() => {});
    const [unread, appearance, memberProfile] = session ? await Promise.all([unreadCount(session.viewer.userId), readAppearance(session.viewer.userId), miniProfile(session.viewer.userId).catch(() => null)])
      : [0, defaultAppearance, null] as const;
    return data({ live: Boolean(session), unread, memberProfile, actor: session?.viewer.userId ?? null, appearance, feedPersonalizationEnabled }, { headers: messengerHeaders });
  } catch (error) {
    // Une panne de la session/du décor global ne doit pas masquer le 503 du fil.
    // Les autres routes gardent leur comportement et aucune session n’est effacée.
    const path = new URL(request.url).pathname.replace(/\/+$/, "").toLowerCase();
    if (path !== FEED_PATH) throw error;
    return data({ ...fallback, actor: undefined }, { headers: messengerHeaders });
  }
}

export default function App({ loaderData }: Route.ComponentProps) {
  const { live, unread, actor } = loaderData;
  const [observed, setObserved] = useState<number | null>(null);
  const refresh = useRef<(() => void) | null>(null);
  const last = useRef(unread);
  const { key } = useLocation();

  useEffect(() => {
    last.current = unread;
    setObserved(null);
  }, [unread, live]);

  useEffect(() => {
    if (!live) return;
    const source = new EventSource("/messages/evenements");
    let timer: ReturnType<typeof setTimeout> | null = null;
    let active = true;
    const stop = new AbortController();
    const update = () => {
      if (timer !== null || !active) return;
      timer = setTimeout(async () => {
        try {
          const res = await fetch("/notifications/compteur", { cache: "no-store", signal: stop.signal });
          if (res.status === 401) { active = false; source.close(); setObserved(0); }
          if (!active || !res.ok) return;
          const { unread: count } = await res.json() as { unread: number };
          if (active && Number.isSafeInteger(count) && count >= 0) {
            setObserved(count);
            if (count !== last.current) {
              last.current = count;
              window.dispatchEvent(new Event(unreadChanged));
            }
          }
        } catch { /* Ne pas remplacer un compteur connu par zéro sur une erreur transitoire. */ }
        finally { timer = null; }
      }, 180);
    };
    refresh.current = update;
    const messenger = () => window.dispatchEvent(new Event(messengerChanged));
    source.addEventListener("refresh", messenger);
    source.addEventListener("notifications", update);
    window.addEventListener("focus", update);
    const poll = setInterval(update, 15_000);
    return () => {
      active = false;
      refresh.current = null;
      if (timer !== null) clearTimeout(timer);
      clearInterval(poll);
      stop.abort();
      source.close();
      window.removeEventListener("focus", update);
    };
  }, [live]);
  useEffect(() => { refresh.current?.(); }, [live, key, unread]);

  return <UnreadAlerts.Provider value={live ? observed ?? unread : 0}><MemberAccount.Provider value={loaderData.memberProfile}><DraftBoundary actor={actor}><Outlet /></DraftBoundary></MemberAccount.Provider></UnreadAlerts.Provider>;
}
