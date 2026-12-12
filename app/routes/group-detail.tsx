import { TopicText } from "../search/topic-text";
import { offerHandoff, respondToHandoff } from "../closure/repository.server";
import { publicationId as uuid } from "../publications/audience";
import { nodeWorldVerifiedPublicationIdentity } from "../publications/repository.server";
import { groupReviewPath } from "../moderation/review";
import { reportHref } from "../moderation/reports";
import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { GroupCover } from "../groups/group-cover";
import { changeMembership, groupDetail, groupHeaders, groupSession, membershipIntent } from "../groups/groups.server";
import { listGroupPosts } from "../groups/posts.server";
import { PublishedMediaCarousel } from "../publications/carousel";
import { canReadGroupPosts, groupVisibilityLabels } from "../groups/groups";
import type { Route } from "./+types/group-detail";

export function headers() { return groupHeaders; }
const reject = (error: string, status: number) => data({ error }, { status, headers: groupHeaders });

export async function loader({ request, params }: Route.LoaderArgs) {
  const session = await groupSession(request);
  if (!session) return redirect("/?next=" + encodeURIComponent(new URL(request.url).pathname), { headers: groupHeaders });
  const group = await groupDetail(params.id, session);
  if (!group) throw new Response("Groupe introuvable.", { status: 404, headers: groupHeaders });
  const canRead = canReadGroupPosts(group.visibility, true, group.role);
  const posts = canRead ? await listGroupPosts(group, session, new URL(request.url).searchParams.get("avant")) : null;
  return data({ group, posts }, { headers: groupHeaders });
}

export async function action({ request, params }: Route.ActionArgs) {
  const session = await groupSession(request);
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return reject("Action non autorisée.", 403);
  const form = await request.formData();
  const verb = form.get("intent");
  if (verb === "offer-handoff" || verb === "accept-handoff" || verb === "reject-handoff") {
    if (!uuid.test(params.id)) return reject("Groupe introuvable.", 404);
    const target = form.get("target");
    if (verb === "offer-handoff") {
      if (typeof target !== "string" || !uuid.test(target)) return reject("Choisis un membre du groupe.", 400);
      const candidate = await nodeWorldVerifiedPublicationIdentity(session.auth.nodeWorldApi, session.viewer, target);
      if ((candidate.access !== "friend" && candidate.access !== "other") || !await offerHandoff(params.id, session.viewer.userId, target))
        return reject("La passation ne peut pas être proposée à ce membre.", 403);
    } else if (!await respondToHandoff(params.id, session.viewer.userId, verb === "accept-handoff")) {
      return reject("Cette proposition n’est plus disponible.", 403);
    }
    return data({ ok: true }, { headers: groupHeaders });
  }
  const intent = membershipIntent(verb);
  if (!intent) return reject("Action inconnue.", 400);
  const target = form.get("target");
  if (!await changeMembership(params.id, session.viewer.userId, intent, typeof target === "string" ? target : null)) {
    return reject("Action non autorisée ou demande expirée.", 403);
  }
  return data({ ok: true }, { headers: groupHeaders });
}

export default function GroupDetail({ loaderData: { group, posts }, actionData }: Route.ComponentProps) {
  return <MemberNavigation>
    <main className="member-feed group-details">
      <Link to="/groupes">Retour aux groupes</Link>
      <h1>{group.name}</h1>
      <GroupCover src={group.cover} />
      <p>{groupVisibilityLabels[group.visibility]} · {group.memberCount} {group.memberCount === 1 ? "membre" : "membres"}</p>
      <Link to={reportHref("group", group.id)}>Signaler le groupe</Link>
      {group.description && <p className="group-description">{group.description}</p>}
      {group.readOnly && <p role="status">Ce groupe est en lecture seule.</p>}
      {group.handoff?.forMe && <section aria-label="Proposition de passation">
        <h2>Reprendre la gestion du groupe</h2>
        <p>Le responsable te propose de reprendre le groupe. Tu peux accepter ou refuser.</p>
        <Form method="post">
          <button className="button button-primary" name="intent" value="accept-handoff">Accepter la passation</button>{" "}
          <button className="button button-outline" name="intent" value="reject-handoff">Refuser la passation</button>
        </Form>
      </section>}
      {group.role === "OWNER" && !group.readOnly && <section id="passation" aria-label="Passation du groupe">
        <h2>Proposer une passation</h2>
        {group.handoff && <p>Une proposition est en attente.</p>}
        {group.handoffCandidates.length > 0 ? <Form method="post">
          <label htmlFor="handoff-member">Membre du groupe</label>{" "}
          <select id="handoff-member" name="target" required defaultValue=""><option value="" disabled>Choisir un membre</option>
            {group.handoffCandidates.map(member => <option key={member.id} value={member.id}>{member.label}</option>)}
          </select>{" "}
          <button className="button button-outline" name="intent" value="offer-handoff">Proposer de reprendre le groupe</button>
        </Form> : <p>Aucun autre membre disponible.</p>}
      </section>}
      {!group.readOnly && (group.role === "OWNER" ? <><p>Tu es responsable de ce groupe.</p><Link to={groupReviewPath(group.id)}>Modérer le groupe</Link></> : <Form method="post">
        {group.role === "MEMBER"
          ? <button className="button button-outline" name="intent" value="leave">Quitter le groupe</button>
          : group.requested
            ? <><p>Demande d’adhésion en attente.</p><button className="button button-outline" name="intent" value="cancel">Annuler ma demande</button></>
            : <button className="button button-primary" name="intent" value="join">{group.visibility === "OPEN" ? "Rejoindre le groupe" : "Demander à rejoindre"}</button>}
      </Form>)}
      {actionData && "error" in actionData && <p role="alert">{actionData.error}</p>}
      {!group.readOnly && group.role === "OWNER" && group.visibility === "PRIVATE" && <section aria-label="Demandes d’adhésion">
        <h2>Demandes d’adhésion</h2>
        <Link to={`/groupes/${group.id}/invitations`}>Gérer les invitations</Link>
        {!group.requests.length && <p>Aucune demande en attente.</p>}
        <ul>{group.requests.map(request => <li key={request.userId}><Form method="post" className="group-actions">
          <span>{request.label}</span>
          <input type="hidden" name="target" value={request.userId} />
          <button className="button button-primary" name="intent" value="approve">Accepter</button>
          <button className="button button-outline" name="intent" value="reject">Refuser</button>
        </Form></li>)}</ul>
      </section>}
      <section aria-label="Publications du groupe"><h2>Publications</h2>
        {group.role && !group.readOnly && <Link className="button button-primary" to={"/publications/creer?groupe=" + group.id}>Créer une publication dans ce groupe</Link>}
        {!posts ? <p>Les publications sont réservées aux membres de ce groupe privé.</p> : <>
          {!posts.items.length && <p>Aucune publication pour le moment.</p>}
          {posts.items.map(post => <article className="group-feed-post" key={post.id}>
            <strong>{post.author}</strong>{" · "}<time dateTime={post.createdAt}>{post.timeLabel}</time>{post.modified && <span> · Modifié</span>}
            {post.body && <p><TopicText body={post.body} /></p>}
            {post.media.length > 0 && <PublishedMediaCarousel items={post.media} />}
            <p><Link to={"/publications/" + post.id}>{post.isShort ? "Ouvrir le Short" : "Ouvrir la publication"}</Link></p>
          </article>)}
          {posts.previous && <Link to={`/groupes/${group.id}?avant=${posts.previous}`}>Publications précédentes</Link>}
        </>}
      </section>
    </main>
  </MemberNavigation>;
}
