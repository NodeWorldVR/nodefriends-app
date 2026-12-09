import { useState } from "react";
import { CalendarDays, MapPin, Mountain, Settings, UserRound } from "lucide-react";
import { data, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { ownProfilePath, profileCoverPath } from "../profiles/own-profile";
import { readOwnProfile } from "../profiles/own-profile.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/own-profile";
import "../profiles/profile.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
const month = new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", timeZone: "UTC" });
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return redirect("/?next=" + encodeURIComponent(ownProfilePath), { headers: privateHeaders });
  return data(await readOwnProfile(viewer, auth.nodeWorldApi), { headers: privateHeaders });
}

export default function OwnProfile({ loaderData }: Route.ComponentProps) {
  const p = loaderData;
  const [missingCover, setMissingCover] = useState(false);
  const [missingAvatar, setMissingAvatar] = useState(false);
  return <MemberNavigation>
    <main className="member-feed own-profile">
      <h1>Profil</h1>
      <div className="own-cover">{p.hasCover && !missingCover &&
        <img src={profileCoverPath} onError={() => setMissingCover(true)} alt="" />}</div>
      <header className="own-identity">
        <div className="own-avatar" aria-hidden="true">
          {p.avatar && !missingAvatar
            ? <img src={p.avatar} referrerPolicy="no-referrer" onError={() => setMissingAvatar(true)} alt="" />
            : <UserRound size="50%" />}
        </div>
        <div className="own-names">
          {p.displayName && <h2>{p.displayName}</h2>}
          {p.username && <p className="own-username">@{p.username}</p>}
          {p.bio && <p className="own-bio">{p.bio}</p>}
          {!p.username && <p role="status">L’identité NodeWorld est momentanément indisponible.</p>}
        </div>
        <Link className="button button-outline own-settings" to="/parametres/compte">
          <Settings size={19} aria-hidden="true" /> Paramètres
        </Link>
      </header>
      <section className="own-about" aria-labelledby="own-about-heading">
        <h2 id="own-about-heading">À propos</h2>
        {p.bio && <p className="own-bio">{p.bio}</p>}
        {p.city && <p><MapPin size={18} aria-hidden="true" /><span>{p.city}</span></p>}
        {!!p.interests.length && <p><Mountain size={18} aria-hidden="true" /><span>{p.interests.join(", ")}</span></p>}
        {p.memberSince && <p><CalendarDays size={18} aria-hidden="true" />
          <span>Membre depuis <time dateTime={p.memberSince}>{month.format(new Date(p.memberSince))}</time></span></p>}
        {!p.bio && !p.city && !p.interests.length && !p.memberSince && <p>Aucune information à afficher.</p>}
      </section>
    </main>
  </MemberNavigation>;
}
