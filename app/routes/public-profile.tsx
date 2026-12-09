import { useState } from "react";
import { data, Link, redirect } from "react-router";
import { UserRound } from "lucide-react";
import { MemberNavigation } from "../member/navigation";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { ownProfilePath } from "../profiles/own-profile";
import { ProfilePosts } from "../profiles/posts";
import { readPublicProfilePosts } from "../profiles/posts.server";
import { publicProfileHref, publicProfileId } from "../profiles/public-profile";
import { miniProfile, otherProfileAvailable } from "../profiles/public-profile.server";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/public-profile";
import "../profiles/profile.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Profil · NodeFriends" }, { name: "robots", content: "noindex, nofollow" }]; }

export async function loader({ request, params }: Route.LoaderArgs) {
  const owner = publicProfileId(publicProfileHref(params.id));
  const auth = configuredAuth() && getAuthRuntime();
  const viewer = auth && await auth.readNodeWorldIdentity(request);
  if (viewer && owner === viewer.userId) return redirect(ownProfilePath, { headers: privateHeaders });
  const signIn = auth && owner ? "/auth/start?next=" + encodeURIComponent(publicProfileHref(owner)) : nodeWorldAccountLinks.signIn;
  const absent = () => data({ profile: null, posts: null, connected: Boolean(viewer), signIn }, { status: 404, headers: privateHeaders });
  if (!owner || !await otherProfileAvailable(owner, viewer || null, auth ? auth.nodeWorldApi : undefined)) return absent();
  const profile = await miniProfile(owner);
  if (!profile) return absent();
  const posts = await readPublicProfilePosts(owner, new URL(request.url).searchParams.get("avant"));
  if (!await miniProfile(owner)) return absent();
  return data({ profile, posts, owner, connected: Boolean(viewer), signIn }, { headers: privateHeaders });
}

export default function PublicProfile({ loaderData }: Route.ComponentProps) {
  const { profile, posts } = loaderData;
  const [missingAvatar, setMissingAvatar] = useState(false);
  const content = <main className={"own-profile mini-profile " + (loaderData.connected ? "member-feed" : "post-view")}>
    <h1>Profil</h1>
    {!profile ? <p>Ce profil est inaccessible ou introuvable.</p> : <>
      <header className="mini-identity">
        <div className="mini-avatar" aria-hidden="true">
          {profile.avatar && !missingAvatar
            ? <img key={profile.avatar} src={profile.avatar} referrerPolicy="no-referrer" alt="" onError={() => setMissingAvatar(true)} />
            : <UserRound size="55%" />}
        </div>
        <div><h2>{profile.displayName}</h2><p>@{profile.username}</p></div>
      </header>
      {posts && <ProfilePosts posts={posts} displayName={profile.displayName} mediaOnly={false}
        olderHref={before => ("owner" in loaderData && typeof loaderData.owner === "string" ? publicProfileHref(loaderData.owner) : "/")
          + "?avant=" + encodeURIComponent(before)} />}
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
