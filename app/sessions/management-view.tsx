import { Form, Link, useNavigation } from "react-router";
import { sessionsHref, sessionsSection } from "./management";

type Opening = { issuedAt: Date };
type Sessions = { current: Opening; others: (Opening & { managementId: string })[]; more: boolean; page: number };
const openedAt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "medium", timeZone: "UTC" });
function OpeningTime({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{openedAt.format(date)} UTC</time>;
}

export function SessionManagement({ sessions, result }: { sessions: Sessions; result?: "closed" | "unavailable" }) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle" && navigation.formData?.get("intent") === "revoke-session";
  return <section id={sessionsSection} aria-labelledby="nodefriends-session-title">
    <h2 id="nodefriends-session-title">Sessions NodeFriends</h2>
    <p>Fermer une autre session ne te déconnecte pas de celle-ci et ne ferme aucune session NodeWorld VR.</p>
    <p><strong>Cette session</strong> · Ouverte le <OpeningTime date={sessions.current.issuedAt} /></p>
    {result === "closed" && <p role="status">Session NodeFriends fermée.</p>}
    {result === "unavailable" && <p role="alert">Cette session ne peut pas être fermée.</p>}
    {sessions.others.length > 0 ? <ul aria-label="Autres sessions NodeFriends">
      {sessions.others.map(session => <li key={session.managementId}>
        <Form method="post">
          <input type="hidden" name="session" value={session.managementId} />
          <p>Autre session · Ouverte le <OpeningTime date={session.issuedAt} /></p>
          <button type="submit" className="button button-outline" name="intent" value="revoke-session"
            aria-label={"Fermer la session ouverte le " + openedAt.format(session.issuedAt) + " UTC"} disabled={busy}>Fermer cette session</button>
        </Form>
      </li>)}
    </ul> : <p>{sessions.page === 1 ? "Aucune autre session NodeFriends." : "Aucune session sur cette page."}</p>}
    {(sessions.page > 1 || sessions.more) && <nav aria-label="Pages des sessions NodeFriends">
      {sessions.page > 1 && <Link to={sessionsHref(sessions.page - 1)}>Page précédente</Link>}
      {sessions.more && <Link to={sessionsHref(sessions.page + 1)}>Page suivante</Link>}
    </nav>}
  </section>;
}
