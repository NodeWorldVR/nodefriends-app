import { readReactionSummaries } from "../publications/reactions.server";
import { SecondaryActions } from "../member/visual-components";
import { publicationTrashPath } from "../publications/lifecycle";
import { editProfilePath } from "../profiles/edit";
import { useState } from "react";
import { Image, Info, Pencil, Settings, UserRound } from "lucide-react";
import { data, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { ownProfilePath, profileCoverPath } from "../profiles/own-profile";
import { readOwnProfile } from "../profiles/own-profile.server";
import { readOwnProfilePosts } from "../profiles/posts.server";
import { ProfileAbout } from "../profiles/about";
import { ProfilePosts } from "../profiles/posts";
import { profileSections, profileSectionHref, resolveProfileSection } from "../profiles/tabs";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/own-profile";
import "../profiles/profile.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (!auth || !viewer) return redirect("/?next=" + encodeURIComponent(ownProfilePath), { headers: privateHeaders });
  const query = new URL(request.url).searchParams;
  const section = resolveProfileSection(query.get("onglet"));
  const [profile, posts] = await Promise.all([
    readOwnProfile(viewer, auth.nodeWorldApi),
    section === "a-propos" ? Promise.resolve(null) : readOwnProfilePosts(viewer.userId, section === "medias", query.get("avant")),
  ]);
  if ((await auth.readNodeWorldIdentity(request))?.userId !== viewer.userId) {
    return redirect("/?next=" + encodeURIComponent(ownProfilePath), { headers: privateHeaders });
  }
  const reactions = posts ? Object.fromEntries(await readReactionSummaries(posts.items.map(post => post.id), viewer.userId)) : {};
  return data({ ...profile, section, posts, reactions }, { headers: privateHeaders });
}

export default function OwnProfile({ loaderData }: Route.ComponentProps) {
  const p = loaderData;
  const [missingCover, setMissingCover] = useState(false);
  const [missingAvatar, setMissingAvatar] = useState(false);
  return <MemberNavigation layout="profile">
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
        <div className="own-actions">
          <Link className="button button-primary own-settings" to={editProfilePath}><Pencil size={19} aria-hidden="true" /> Modifier le profil</Link>
          <Link className="button button-outline own-settings" to="/parametres/compte"><Settings size={19} aria-hidden="true" /> Paramètres</Link><SecondaryActions label="Autres actions du profil"><Link to={publicationTrashPath}>Corbeille des publications</Link></SecondaryActions>
        </div>
      </header>
      
      <nav className="own-tabs" aria-label="Rubriques du profil">
        {profileSections.map(section => <Link key={section.id} to={profileSectionHref(section.id)}
          aria-current={p.section === section.id ? "page" : undefined}>{section.id === "medias" ? <Image size={20} aria-hidden="true" /> : section.id === "a-propos" ? <Info size={20} aria-hidden="true" /> : null}{section.label}</Link>)}
      </nav>
      <div className={p.section === "publications" ? "own-columns" : undefined}>
        {p.posts && <ProfilePosts posts={p.posts} mediaOnly={p.section === "medias"} displayName={p.displayName} avatar={p.avatar} ownReactions={p.reactions} />}
        {p.section !== "medias" && <ProfileAbout profile={p} />}
      </div>
    </main>
  </MemberNavigation>;
}
