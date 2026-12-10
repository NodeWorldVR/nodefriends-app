import { Search, Send, SquarePen } from "lucide-react";
import { contactPresentation } from "../profiles/contact-presentation.server";
import { MemberAvatar, SecondaryActions } from "../member/visual-components";
import { useRestoredDraft, useClearDraft, useMarkUncertainDraft } from "../recovery/draft-boundary";
import { draftActorMatches } from "../recovery/drafts";
import { blockHref } from "../privacy/blocks";
import { messengerChanged } from "../notifications/live";
import { reportHref } from "../moderation/reports";
import { useEffect, useRef, useState } from "react";
import { data, Form, Link, redirect, useFetcher, useRevalidator } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { nodeWorldProfileId } from "../groups/invitations";
import { publicationId } from "../publications/audience";
import { MessengerFailure, messengerApi, messengerHeaders, messengerSession, preflight } from "../messages/messenger.server";
import { messageMaxLength, messageText, type ComposerState, type History } from "../messages/messenger";
import type { Route } from "./+types/messages";
import "../messages/messages.css";

export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Messagerie · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const session = await messengerSession(request);
  if (!session) return redirect("/?next=" + encodeURIComponent(url.pathname + url.search), { headers: messengerHeaders });
  const id = session.viewer.userId;
  const peer = url.searchParams.get("avec");
  const search = url.searchParams.get("q")?.trim() ?? "";
  const before = url.searchParams.get("avant");
  const empty = { conversations: [], incoming: [], contacts: {} as Awaited<ReturnType<typeof contactPresentation>> };
  if (peer && (!publicationId.test(peer) || peer === id)) {
    return data({ ...empty, actor: id, error: "Conversation introuvable.", search, selected: null }, { status: 404, headers: messengerHeaders });
  }
  try {
    const client = messengerApi(session.auth.nodeWorldApi, session.viewer.idToken);
    const inbox = await client.inbox(id);
    const contacts = await contactPresentation([...inbox.conversations.map(row => row.user.id), ...inbox.incoming.map(row => row.user.id)])
      .catch(() => empty.contacts);
    const selected = peer ? await preflight(session, peer, before).then(({ history, identity, state }) => ({
      peer, avatar: contacts[peer]?.avatar, label: contacts[peer]?.displayName ?? inbox.conversations.find(item => item.user.id === peer)?.user.username ??
        inbox.incoming.find(item => item.user.id === peer)?.user.username ?? identity.label,
      history, state, before: before && publicationId.test(before) ? before : null,
    })).catch((error: unknown) => {
      if (error instanceof MessengerFailure && error.status === 404) return null;
      throw error;
    }) : null;
    return data({ ...inbox, contacts, actor: id, selected, search, error: peer && !selected ? "Conversation introuvable." : null },
      { status: peer && !selected ? 404 : 200, headers: messengerHeaders });
  } catch (error) {
    return data({
      ...empty, actor: id, search, selected: null,
      error: error instanceof MessengerFailure && error.waitlisted
        ? "La messagerie NodeWorld n’est pas encore accessible à ce compte en attente du jeu VR."
        : "La messagerie est temporairement indisponible.",
    }, { status: 503, headers: messengerHeaders });
  }
}

type Outcome = { state: "sent" | "uncertain" | "refused"; message?: string };

export async function action({ request }: Route.ActionArgs) {
  const session = await messengerSession(request);
  const result = (outcome: Outcome, status = 200) => data(outcome, { status, headers: messengerHeaders });
  if (!session || request.method !== "POST" || !session.auth.sameOrigin(request)) return result({ state: "refused", message: "Action non autorisée." }, 403);
  const form = await request.formData();
  const intent = form.get("intent");
  const actor = session.viewer.userId;
  if (!draftActorMatches(form, actor)) return result({ state: "refused", message: "Ce compte ne correspond pas à la rédaction." }, 403);
  if (intent === "open") {
    const peer = nodeWorldProfileId(form.get("profile"));
    return peer && actor !== peer ? redirect("/messages?avec=" + peer, { headers: messengerHeaders })
      : result({ state: "refused", message: "Colle le lien du profil NodeWorld de ton contact." }, 400);
  }
  const peer = form.get("peer");
  if (typeof peer !== "string" || !publicationId.test(peer) || actor === peer) return result({ state: "refused", message: "Conversation introuvable." }, 404);

  if (intent === "accept" || intent === "reject") {
    try {
      const current = await preflight(session, peer);
      if (current.state !== "incoming" || !current.history.thread) return result({ state: "refused", message: "Cette demande n’est plus disponible." }, 404);
      await current.client.answer(current.history.thread.id, intent);
      return result({ state: "sent", message: intent === "accept" ? "Demande acceptée." : "Demande refusée." });
    } catch {
      return result({ state: "refused", message: "La demande n’a pas pu être confirmée. Actualise la conversation." }, 503);
    }
  }

  if (intent !== "send") return result({ state: "refused", message: "Action inconnue." }, 400);
  const body = messageText(form.get("body"));
  if (!body) return result({ state: "refused", message: "Écris un message de 1 à 2 000 caractères." }, 400);
  let current;
  try { current = await preflight(session, peer); }
  catch { return result({ state: "refused", message: "Impossible de préparer l’envoi. Rien n’a été envoyé." }, 503); }
  if (current.state !== "direct" && current.state !== "request") return result({ state: "refused", message: "Tu ne peux pas envoyer de message dans cette conversation." }, 403);

  try {
    await current.client.send(actor, peer, body);
    return result({ state: "sent" });
  } catch (error) {
    // Une absence de réponse ne dit pas si Messenger a déjà écrit le message.
    if (!(error instanceof MessengerFailure) || error.status >= 500) return result({ state: "uncertain", message: "Envoi non confirmé." });
    return result({ state: "refused", message: error.status === 429
      ? "Trop de messages rapprochés. Réessaie plus tard." : "Messenger a refusé cet envoi." }, 400);
  }
}

const clock = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const fullTimestamp = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });

function MessageClock({ stamp }: { stamp: string }) {
  const date = new Date(stamp);
  return <time dateTime={stamp} title={fullTimestamp.format(date) + " (UTC)"}>{clock.format(date)}</time>;
}

function MessagePanel({ peer, label, avatar, history, state, actor, before }: {
  peer: string; label: string; avatar?: string | null; history: History; state: ComposerState; actor: string; before: string | null;
}) {
  const composer = useFetcher<Outcome>();
  const response = useFetcher<Outcome>();
  const revalidator = useRevalidator();
  const lastList = useRef<HTMLOListElement>(null);
  const submitting = useRef(false);
  const draftKey = "message:" + peer;
  const resumed = useRestoredDraft(draftKey);
  const clearDraft = useClearDraft();
  const [body, setBody] = useState(resumed?.body ?? "");
  const markUncertainDraft = useMarkUncertainDraft();
  const [uncertain, setUncertain] = useState(resumed?.uncertain ?? false);
  const busy = composer.state !== "idle";
  useEffect(() => {
    if (!submitting.current || busy) return;
    submitting.current = false;
    if (composer.data?.state === "sent") { clearDraft(draftKey); setBody(""); }
    if (composer.data?.state === "uncertain") setUncertain(true);
    else if (composer.data?.state === "refused") markUncertainDraft(draftKey, false);
  }, [busy, composer.data, clearDraft, draftKey, markUncertainDraft]);
  useEffect(() => {
    if (lastList.current) lastList.current.scrollTop = lastList.current.scrollHeight;
  }, [history.messages.length, history.messages.at(-1)?.id]);
  const canSend = state === "direct" || state === "request";
  const firstId = history.messages[0]?.id;

  return <section className="conversation-panel" aria-label="Conversation sélectionnée">
    <Link to="/messages" className="messages-mobile-back">Retour aux conversations</Link>
    <header className="conversation-heading"><MemberAvatar image={avatar} label={label} /><h2>{label}</h2>
      {state !== "readonly" && <SecondaryActions label="Actions de la conversation"><Link to={blockHref(peer, "/messages?avec=" + peer)}>Bloquer ce compte</Link></SecondaryActions>}
    </header>
    {firstId && history.hasMore && <Link to={`/messages?avec=${peer}&avant=${firstId}`}>Messages précédents</Link>}
    {!history.messages.length && <p>Aucun message dans cette conversation.</p>}
    <ol className="conversation-messages" ref={lastList} aria-label="Historique de la conversation">
      {history.messages.map(item => {
        const mine = item.sender.id === actor;
        return <li key={item.id} className={mine ? "message-own" : "message-other"}>
          {!mine && <MemberAvatar image={avatar} label={label} />}
          <div className="conversation-message-block">
            <span className="visual-sr">{mine ? "Toi" : label}</span>
            <p className="conversation-bubble">{item.body || "Message sans texte"}</p>
            <div className="conversation-message-meta"><MessageClock stamp={item.createdAt} />
              <SecondaryActions label="Actions du message">
                <Link to={reportHref("message", item.id, { avec: peer, ...(before ? { avant: before } : {}) })}>Signaler ce message</Link>
              </SecondaryActions>
            </div>
          </div>
        </li>;
      })}
    </ol>
    {state === "waiting" && <p>Ta demande est en attente d’acceptation.</p>}
    {state === "readonly" && <p>Conversation en lecture seule.</p>}
    {state === "incoming" && <response.Form method="post">
      <input type="hidden" name="peer" value={peer} />
      <p>Cette personne veut démarrer une conversation.</p>
      <button name="intent" value="accept" className="button button-primary">Accepter la demande</button>{" "}
      <button name="intent" value="reject" className="button button-outline">Refuser la demande</button>
    </response.Form>}
    {response.data?.message && <p role={response.data.state === "refused" ? "alert" : "status"}>{response.data.message}</p>}
    {(canSend || body || uncertain) && <composer.Form data-draft-kind="message" data-draft-key={draftKey} method="post" className="message-form" onSubmit={() => { submitting.current = true; }}>
      <input type="hidden" name="peer" value={peer} />
      <input type="hidden" name="intent" value="send" />
      {state === "request" && <p>Le premier message sera une demande de conversation.</p>}
      <label className="visual-sr" htmlFor="message-body">Écrire un message</label>
      <div className="message-input-row"><textarea id="message-body" name="body" value={body} rows={1} placeholder="Écrire un message…" maxLength={messageMaxLength} readOnly={busy || uncertain || !canSend}
        onChange={event => setBody(event.target.value)} />
      <button type="submit" className="button button-primary" disabled={busy || uncertain || !canSend || !messageText(body)} aria-label={busy ? "Envoi en cours…" : "Envoyer"} title="Envoyer">
        <Send size={20} aria-hidden="true" />
      </button></div>
      {uncertain ? <div>
        <p role="status">Envoi non confirmé. Le texte est conservé. Vérifie la conversation avant un nouvel envoi.</p>
        <button type="button" className="button button-outline" onClick={() => revalidator.revalidate()}>Actualiser la conversation</button>{" "}
        <button type="button" className="button button-outline" onClick={() => { markUncertainDraft(draftKey, false); setUncertain(false); }}>Reprendre la saisie</button>
      </div> : !busy && composer.data?.state === "refused" && <p role="alert">{composer.data.message}</p>}
    </composer.Form>}
  </section>;
}

export default function Messages({ loaderData, actionData }: Route.ComponentProps) {
  const { actor, selected, search, error, contacts } = loaderData;
  const [composerOpen, setComposerOpen] = useState(false);
  const revalidator = useRevalidator();
  const refresh = useRef(revalidator.revalidate);
  refresh.current = revalidator.revalidate;
  const connect = !error || error === "Conversation introuvable.";
  useEffect(() => {
    if (!connect) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onChanged = () => {
      if (timer !== null) return;
      timer = setTimeout(() => { timer = null; void refresh.current(); }, 180);
    };
    window.addEventListener(messengerChanged, onChanged);
    return () => {
      if (timer !== null) clearTimeout(timer);
      window.removeEventListener(messengerChanged, onChanged);
    };
  }, [connect]);

  const filter = <T extends { user: { id: string; username: string } },>(items: readonly T[]) =>
    items.filter(item => [item.user.username, contacts[item.user.id]?.displayName ?? ""].some(name => name.toLocaleLowerCase().includes(search.toLocaleLowerCase())));
  const conversations = filter(loaderData.conversations);
  const incoming = filter(loaderData.incoming);
  return <MemberNavigation layout="social">
    <main className="messages-page">
      <h1>Messagerie</h1>
      {error && <p role="alert">{error}</p>}
      <div className={`messages-layout${selected ? " has-conversation" : ""}`}>
        <section className="messages-list" aria-label="Conversations">
          <div className="messages-list-tools">
            <Form method="get" action="/messages" className="conversation-search">
              <label htmlFor="conversation-search" className="visual-sr">Rechercher une conversation</label>
              <button type="submit" aria-label="Rechercher une conversation"><Search size={20} aria-hidden="true" /></button>
              <input id="conversation-search" type="search" name="q" defaultValue={search} key={search} placeholder="Rechercher une conversation" />
            </Form>
            {!error && <button type="button" className="messages-new" aria-label="Nouveau message" title="Nouveau message"
              aria-expanded={composerOpen} aria-controls="new-messenger-thread" onClick={() => setComposerOpen(value => !value)}>
              <SquarePen size={23} aria-hidden="true" />
            </button>}
          </div>
          {!error && <div id="new-messenger-thread" hidden={!composerOpen} className="messages-new-panel">
            <Form method="post" action="/messages">
              <label>Nouveau message · lien du profil NodeWorld <input type="url" name="profile" required /></label>
              <button type="submit" name="intent" value="open" className="button button-outline">Ouvrir une conversation</button>
              {actionData?.message && <p role="alert">{actionData.message}</p>}
            </Form>
          </div>}
          {!conversations.length && <p>Aucune conversation à afficher.</p>}
          <ul>{conversations.map(entry => <li key={entry.id}>
            <Link to={"/messages?avec=" + entry.user.id} aria-current={selected?.peer === entry.user.id ? "page" : undefined}>
              <MemberAvatar image={contacts[entry.user.id]?.avatar} label={contacts[entry.user.id]?.displayName || entry.user.username} />
              <span className="conversation-preview"><strong>{contacts[entry.user.id]?.displayName || entry.user.username}</strong>{entry.preview && <small>{entry.preview}</small>}</span>
              {entry.lastMessageAt && <MessageClock stamp={entry.lastMessageAt} />}
            </Link>
          </li>)}</ul>
          {incoming.length > 0 && <section aria-label="Demandes de message"><h3>Demandes de message</h3>
            <ul>{incoming.map(entry => <li key={entry.id}><Link to={"/messages?avec=" + entry.user.id}><MemberAvatar image={contacts[entry.user.id]?.avatar} label={entry.user.username} /><span className="conversation-preview"><strong>{contacts[entry.user.id]?.displayName || entry.user.username}</strong><small>{entry.preview}</small></span></Link></li>)}</ul>
          </section>}
        </section>
        {selected ? <MessagePanel key={selected.peer} {...selected} actor={actor} /> : <p className="messages-placeholder">Sélectionne une conversation.</p>}
      </div>
    </main>
  </MemberNavigation>;
}
