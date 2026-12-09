import { useState } from "react";
import { data, Link, redirect } from "react-router";
import { UserRound } from "lucide-react";
import { MemberNavigation } from "../member/navigation";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { ProfileAbout } from "../profiles/about";
import { ownProfilePath } from "../profiles/own-profile";
import { ProfilePosts } from "../profiles/posts";
import { readConnectedProfilePosts, readPublicProfilePosts } from "../profiles/posts.server";
import { friendProfileCoverHref, mayReadProfileDetails, publicProfileHref, publicProfileId } from "../profiles/public-profile";
import { localProfileDetails, miniProfile, profileRelationship } from "../profiles/public-profile.server";
import { profileSections, profileSectionHref, resolveProfileSection, type ProfileSection } from "../profiles/tabs";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/public-profile";
import "../profiles/profile.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Profil · NodeFriends" }, { name: "robots", content: "noindex, nofollow" }]; }

const sectionHref = (owner: string, section: ProfileSection, before?: string) =>
  publicProfileHref(owner) + profileSectionHref(section, before).slice(ownProfilePath.length);

export async function loader({ request, params }: Route.LoaderArgs) {
  const owner = publicProfileId(publicProfileHref(params.id));
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (viewer && owner === viewer.userId) return redirect(ownProfilePath, { headers: privateHeaders });
  const signIn = auth && owner ? "/auth/start?next=" + encodeURIComponent(publicProfileHref(owner)) : nodeWorldAccountLinks.signIn;
  const absent = () => data({ profile: null, posts: null, details: null, owner: null, section: "publications" as const, connected: Boolean(viewer), signIn }, { status: 404, headers: privateHeaders });
  if (!owner) return absent();
  const relation = await profileRelationship(owner, viewer || null, auth ? auth.nodeWorldApi : undefined);
  const canSeeMini = (access: typeof relation.access) => access === "guest" || access === "friend" || access === "other";
  if (!canSeeMini(relation.access)) return absent();
  const profile = await miniProfile(owner);
  if (!profile) return absent();

  const query = new URL(request.url).searchParams;
  const section = resolveProfileSection(query.get("onglet"));
  const before = query.get("avant");
  if (auth && viewer && mayReadProfileDetails(relation.access)) {
    const [more, posts] = await Promise.all([
      localProfileDetails(owner),
      section === "a-propos" ? Promise.resolve(null) : readConnectedProfilePosts(owner, viewer.userId, true, section === "medias", before),
    ]);
    const current = await auth.readNodeWorldIdentity(request);
    if (current?.userId !== viewer.userId) return absent();
    const [verified, latest] = await Promise.all([profileRelationship(owner, current, auth.nodeWorldApi), miniProfile(owner)]);
    if (!latest || !canSeeMini(verified.access)) return absent();
    if (mayReadProfileDetails(verified.access)) {
      const memberSince = "memberSince" in verified ? verified.memberSince ?? null : null;
      return data({ profile: latest, posts, owner, section, details: { ...more, memberSince },
        connected: true, signIn }, { headers: privateHeaders });
    }
  }
  const miniSection: ProfileSection = viewer && section === "medias" ? "medias" : "publications";
  const posts = viewer
    ? await readConnectedProfilePosts(owner, viewer.userId, false, miniSection === "medias", before)
    : await readPublicProfilePosts(owner, before);
  if (auth && viewer) {
    const current = await auth.readNodeWorldIdentity(request);
    if (current?.userId !== viewer.userId || !canSeeMini((await profileRelationship(owner, current, auth.nodeWorldApi)).access)) return absent();
  }
  const latest = await miniProfile(owner);
  if (!latest) return absent();
  return data({ profile: latest, posts, owner, section: miniSection, details: null,
    connected: Boolean(viewer), signIn }, { headers: privateHeaders });
}

export default function PublicProfile({ loaderData }: Route.ComponentProps) {
  const { profile, posts, owner, section, details } = loaderData;
  const [missingAvatar, setMissingAvatar] = useState(false);
  const [missingCover, setMissingCover] = useState(false);
  const content = <main className={"own-profile mini-profile " + (loaderData.connected ? "member-feed" : "post-view")}>
    <h1>Profil</h1>
    {!profile || !owner ? <p>Ce profil est inaccessible ou introuvable.</p> : <>
      {details && <div className="own-cover">{details.hasCover && !missingCover &&
        <img src={friendProfileCoverHref(owner)} alt="" onError={() => setMissingCover(true)} />}</div>}
      <header className="mini-identity">
        <div className="mini-avatar" aria-hidden="true">
          {profile.avatar && !missingAvatar
            ? <img key={profile.avatar} src={profile.avatar} referrerPolicy="no-referrer" alt="" onError={() => setMissingAvatar(true)} />
            : <UserRound size="55%" />}
        </div>
        <div><h2>{profile.displayName}</h2><p>@{profile.username}</p></div>
      </header>
      {loaderData.connected && <nav className="own-tabs" aria-label="Rubriques du profil">
        {profileSections.filter(tab => tab.id !== "a-propos" || details).map(tab => <Link key={tab.id} aria-current={tab.id === section ? "page" : undefined}
          to={sectionHref(owner, tab.id)}>{tab.label}</Link>)}
      </nav>}
      <div className={details && section === "publications" ? "own-columns" : undefined}>
        {posts && <ProfilePosts posts={posts} displayName={profile.displayName} mediaOnly={section === "medias"}
          olderHref={before => sectionHref(owner, section, before)} />}
        {details && section !== "medias" && <ProfileAbout profile={details} />}
      </div>
    </>}
  </main>;
  if (loaderData.connected) return <MemberNavigation>{content}</MemberNavigation>;
  return <div className="public-page post-preview-page">
    <header className="topbar">
      <Link className="brand" to="/">NodeFriends</Link>
      <nav className="publication-account" aria-label="Compte">
        <a className="button button-outline" href={loaderData.signIn}>Connexion</a>
        <a className="button button-primary" href={nodeWorldAccountLinks.signUp}>Créer un compte</a>
      </nav>
    </header>
    {content}
  </div>;
}
