import { followStatus } from "../follows/repository.server";
import { followActions, followsPath } from "../follows/follows";
import { useState } from "react";
import { data, Link, redirect, useFetcher } from "react-router";
import { UserRound } from "lucide-react";
import { MemberNavigation } from "../member/navigation";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { verifiedHideProfileDetails } from "../profiles/details-preference.server";
import { ProfileAbout } from "../profiles/about";
import { ownProfilePath } from "../profiles/own-profile";
import { ProfilePosts } from "../profiles/posts";
import { readConnectedProfilePosts, readPublicProfilePosts } from "../profiles/posts.server";
import { friendProfileCoverHref, mayReadProfileDetails, publicProfileHref, publicProfileId } from "../profiles/public-profile";
import { localProfileDetails, miniProfile, profileRelationship } from "../profiles/public-profile.server";
import { actOnProfileRelationship, profileActions, profileMessageHref } from "../profiles/relationship-actions.server";
import type { RelationshipStatus } from "../profiles/relationship-actions";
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
  const absent = () => data({ profile: null, posts: null, details: null, actions: null, following: null, owner: null, section: "publications" as const, connected: Boolean(viewer), signIn }, { status: 404, headers: privateHeaders });
  if (!owner) return absent();
  const relation = await profileRelationship(owner, viewer || null, auth ? auth.nodeWorldApi : undefined);
  const canSeeMini = (access: typeof relation.access) => access === "guest" || access === "friend" || access === "other";
  if (!canSeeMini(relation.access)) return absent();
  const profile = await miniProfile(owner);
  if (!profile) return absent();

  const query = new URL(request.url).searchParams;
  const section = resolveProfileSection(query.get("onglet"));
  const before = query.get("avant");
  const messageHrefPending = auth && viewer ? profileMessageHref(auth, viewer, owner) : Promise.resolve(null);
  if (auth && viewer && relation.access === "friend") {
    const hidden = await verifiedHideProfileDetails(owner);
    const [more, posts, messageHref] = await Promise.all([
      mayReadProfileDetails(relation.access, hidden) ? localProfileDetails(owner) : Promise.resolve(null),
      section === "a-propos" ? Promise.resolve(null) : readConnectedProfilePosts(owner, viewer.userId, true, section === "medias", before),
      messageHrefPending,
    ]);
    const current = await auth.readNodeWorldIdentity(request);
    if (current?.userId !== viewer.userId) return absent();
    const [verified, latest] = await Promise.all([profileRelationship(owner, current, auth.nodeWorldApi), miniProfile(owner)]);
    if (!latest || !canSeeMini(verified.access)) return absent();
    if (verified.access === "friend") {
      const actions = await profileActions(auth, current, verified, messageHref);
      const memberSince = "memberSince" in verified ? verified.memberSince ?? null : null;
      const details = more && mayReadProfileDetails(verified.access, await verifiedHideProfileDetails(owner))
        ? { ...more, memberSince } : null;
      // Masquer la fiche ne retire ni les posts pour amis ni l’accès aux groupes.
      const safeSection = !details && section === "a-propos" ? "publications" : section;
      const safePosts = safeSection !== section
        ? await readConnectedProfilePosts(owner, viewer.userId, true, false, before) : posts;
      return data({ profile: latest, posts: safePosts, owner, section: safeSection, details, actions, following: await followStatus(viewer.userId, owner),
        connected: true, signIn }, { headers: privateHeaders });
    }
  }
  const miniSection: ProfileSection = viewer && section === "medias" ? "medias" : "publications";
  const [posts, messageHref] = await Promise.all([
    viewer
      ? readConnectedProfilePosts(owner, viewer.userId, false, miniSection === "medias", before)
      : readPublicProfilePosts(owner, before),
    messageHrefPending,
  ]);
  let actions = null;
  if (auth && viewer) {
    const current = await auth.readNodeWorldIdentity(request);
    if (current?.userId !== viewer.userId) return absent();
    const verified = await profileRelationship(owner, current, auth.nodeWorldApi);
    if (!canSeeMini(verified.access)) return absent();
    actions = await profileActions(auth, current, verified, messageHref);
  }
  const latest = await miniProfile(owner);
  if (!latest) return absent();
  return data({ profile: latest, posts, owner, section: miniSection, details: null, actions, following: viewer ? await followStatus(viewer.userId, owner) : null,
    connected: Boolean(viewer), signIn }, { headers: privateHeaders });
}

export async function action({ request, params }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  const fail = (message: string, status: number) => data({ ok: false, message }, { status, headers: privateHeaders });
  if (!auth || request.method !== "POST" || !auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const viewer = await auth.readNodeWorldIdentity(request);
  const owner = publicProfileId(publicProfileHref(params.id));
  if (!viewer || !owner || viewer.userId === owner) return fail("Ce profil est inaccessible ou introuvable.", 404);
  const relation = await profileRelationship(owner, viewer, auth.nodeWorldApi);
  if ((relation.access !== "friend" && relation.access !== "other") || !await miniProfile(owner))
    return fail("Ce profil est inaccessible ou introuvable.", 404);
  const form = await request.formData();
  const result = await actOnProfileRelationship(auth, viewer, relation, form.get("intent"));
  return data({ ok: result.ok, message: result.message }, { status: result.status, headers: privateHeaders });
}

function ProfileActions({ actions }: { actions: { friends: RelationshipStatus; canAnswer: boolean; messageHref: string | null } }) {
  const update = useFetcher<{ ok: boolean; message: string }>();
  const pending = update.state !== "idle";
  return <section aria-label="Actions de relation" className="own-post-meta">
    {actions.friends === "friend" && <span>Vous êtes amis.</span>}
    {actions.friends === "outgoing" && <span>Demande en cours.</span>}
    {actions.friends === "local" && <span>Demande conservée dans NodeFriends.</span>}
    {actions.friends === "send" && <update.Form method="post">
      <button className="button button-primary" name="intent" value="send" disabled={pending}>Ajouter en ami</button>
    </update.Form>}
    {actions.friends === "incoming" && (actions.canAnswer ? <update.Form method="post" className="own-post-meta">
      <button className="button button-primary" name="intent" value="accept" disabled={pending}>Accepter la demande</button>
      <button className="button button-outline" name="intent" value="reject" disabled={pending}>Refuser la demande</button>
    </update.Form> : <Link to="/amis">Voir la demande dans Amis</Link>)}
    {actions.messageHref && <Link className="button button-outline" to={actions.messageHref}>Message</Link>}
    {update.data?.message && <p role={update.data.ok ? "status" : "alert"}>{update.data.message}</p>}
  </section>;
}

function FollowProfile({ owner, follow }: { owner: string; follow: { id: string; acceptedAt: Date | null } | null }) {
  const update = useFetcher<{ ok: boolean; message: string }>();
  const intent = follow ? follow.acceptedAt ? "unfollow" : "cancel" : "request";
  return <section aria-label="Abonnement à ce profil">
    {follow && <p>{follow.acceptedAt ? "Tu suis ce compte." : "Demande d’abonnement en attente."}</p>}
    <update.Form method="post" action={followsPath}>
      <input type="hidden" name="id" value={follow?.id ?? owner} />
      <button className="button button-outline" name="intent" value={intent} disabled={update.state !== "idle"}>{followActions[intent]}</button>
    </update.Form>
    {update.data?.message && <p role={update.data.ok ? "status" : "alert"}>{update.data.message}</p>}
  </section>;
}

export default function PublicProfile({ loaderData }: Route.ComponentProps) {
  const { profile, posts, owner, section, details, actions, following } = loaderData;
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
      {actions && <ProfileActions key={"relation:" + owner} actions={actions} />}
      {loaderData.connected && <FollowProfile key={"abonnement:" + owner} owner={owner} follow={following} />}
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
