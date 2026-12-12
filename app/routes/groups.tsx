import { Plus, Search, Mail } from "lucide-react";
import { data, Form, Link, redirect } from "react-router";
import { MemberNavigation } from "../member/navigation";
import { GroupCover } from "../groups/group-cover";
import { groupDirectory, groupHeaders, groupSession } from "../groups/groups.server";
import { groupVisibilityLabels } from "../groups/groups";
import type { Route } from "./+types/groups";

export function headers() { return groupHeaders; }
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const session = await groupSession(request);
  if (!session) return redirect("/?next=" + encodeURIComponent(url.pathname + url.search), { headers: groupHeaders });
  const mine = url.searchParams.get("vue") !== "decouvrir";
  const query = url.searchParams.get("q")?.trim() ?? "";
  const requested = Number(url.searchParams.get("page") ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 && requested <= 100000 ? requested : 1;
  return data({ mine, query, page, ...(await groupDirectory(session.viewer.userId, mine, query, page)) }, { headers: groupHeaders });
}

export default function Groups({ loaderData }: Route.ComponentProps) {
  const { mine, groups, more, query, page } = loaderData;
  function indexHref(nextMine: boolean, nextPage = 1) {
    const params = new URLSearchParams(nextMine ? {} : { vue: "decouvrir" });
    if (query) params.set("q", query);
    if (nextPage !== 1) params.set("page", String(nextPage));
    return "/groupes" + (params.size ? "?" + params : "");
  }
  return <MemberNavigation>
    <main className="member-feed">
      <div className="group-toolbar"><h1>Groupes</h1><div className="group-actions"><Link to="/groupes/creer" className="button button-primary"><Plus size={18} aria-hidden="true" /> Créer un groupe</Link></div></div>
      <nav className="group-tabs" aria-label="Vues des groupes">
        <Link to={indexHref(true)} aria-current={mine ? "page" : undefined}>Mes groupes</Link>
        <Link to={indexHref(false)} aria-current={!mine ? "page" : undefined}>Découvrir</Link>
      </nav>
      <Form className="group-search" method="get" action="/groupes">
        {!mine && <input type="hidden" name="vue" value="decouvrir" />}
        <label className="visual-sr" htmlFor="group-search">Rechercher un groupe</label>
        <input id="group-search" type="search" name="q" placeholder="Rechercher un groupe…" defaultValue={query} key={query} />
        <button type="submit" className="button button-outline" aria-label="Rechercher"><Search size={19} aria-hidden="true" /></button>
      </Form>
      {!groups.length && <p>{query ? "Aucun groupe ne correspond à cette recherche." : mine ? "Tu n’as rejoint aucun groupe." : "Aucun groupe à découvrir pour le moment."}</p>}
      <ul className="group-directory" aria-label={mine ? "Mes groupes" : "Découvrir les groupes"}>
        {groups.map(group => <li key={group.id}>
          <GroupCover src={group.cover} lazy />
          <div className="group-directory-text"><h2>{group.name}</h2>
          <p>{groupVisibilityLabels[group.visibility]} · {group.memberCount} {group.memberCount === 1 ? "membre" : "membres"}</p>
          {group.description && <p>{group.description}</p>}</div>
          <Link to={`/groupes/${group.id}`} aria-label={`Ouvrir ${group.name}`} className="button button-outline">Ouvrir</Link>
        </li>)}
      </ul>
      <div className="group-actions"><Link to="/groupes/invitations" className="button button-outline"><Mail size={18} aria-hidden="true" /> Invitations</Link>
        {page > 1 && <Link to={indexHref(mine, page - 1)}>Page précédente</Link>}
        {more && <Link to={indexHref(mine, page + 1)}>Page suivante</Link>}
      </div>
    </main>
  </MemberNavigation>;
}
