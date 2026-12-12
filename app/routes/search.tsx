import { Search } from "lucide-react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { groupVisibilityLabels } from "../groups/groups";
import { groupSession } from "../groups/groups.server";
import { MemberNavigation } from "../member/navigation";
import { publicProfileHref } from "../profiles/public-profile";
import { publicationTime } from "../publication-preview-model";
import { searchVisible } from "../search/repository.server";
import { foldSearch, searchHref, searchPage, searchPath, searchTab, searchTabs, type SearchTab } from "../search/search";
import type { Route } from "./+types/search";
import "./search.css";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
export function headers() { return privateHeaders; }
export function meta() { return [{ title: "Recherche globale · NodeFriends" }, { name: "robots", content: "noindex, nofollow" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const now = Date.now();
  const params = new URL(request.url).searchParams;
  const query = params.get("q")?.trim() ?? "", tab = searchTab(params.get("onglet")), page = searchPage(params.get("page"));
  const signIn = () => redirect("/?next=" + encodeURIComponent(searchPath), { headers: privateHeaders });
  try {
    const session = await groupSession(request);
    if (!session) return signIn();
    const results = foldSearch(query).trim()
      ? await searchVisible(tab, query, page, session.viewer, session.auth.nodeWorldApi, request.signal)
      : null;
    if (results && (await session.auth.readNodeWorldIdentity(request))?.userId !== session.viewer.userId) return signIn();
    return data({ query, tab, page, results, now, failed: false }, { headers: privateHeaders });
  } catch {
    return data({ query, tab, page, results: null, now, failed: true }, { status: 503, headers: privateHeaders });
  }
}

export default function GlobalSearch({ loaderData }: Route.ComponentProps) {
  const { query, tab, page, results, now, failed } = loaderData;
  const navigation = useNavigation();
  const waiting = navigation.state !== "idle" && navigation.location?.pathname === searchPath;
  const activeTab = waiting ? searchTab(new URLSearchParams(navigation.location?.search).get("onglet")) : tab;
  const activeQuery = waiting ? new URLSearchParams(navigation.location?.search).get("q") ?? "" : query;
  const hasResults = Boolean(results && (results.groups.length || results.people.length || results.posts.length));

  return <MemberNavigation>
    <main className="member-feed global-search">
      <h1>Recherche globale</h1>
      <p className="global-search-intro">Retrouve des membres, des groupes et des publications.</p>
      <Form className="global-search-form" method="get" action={searchPath} role="search" aria-label="Rechercher dans les résultats">
        {activeTab !== "membres" && <input type="hidden" name="onglet" value={activeTab} />}
        <label className="global-search-field">
          <Search size={20} aria-hidden="true" />
          <input name="q" type="search" aria-label="Recherche globale" defaultValue={activeQuery} key={activeQuery} />
        </label>
        <button type="submit" className="button button-primary">Rechercher</button>
      </Form>
      <nav className="global-search-tabs" aria-label="Catégories de recherche">
        {(Object.entries(searchTabs) as Array<[SearchTab, string]>).map(([key, label]) =>
          <Link to={searchHref(activeQuery, key)} key={key} aria-current={activeTab === key ? "page" : undefined}>{label}</Link>)}
      </nav>
      <section aria-label={searchTabs[activeTab]} aria-busy={waiting}>
        {waiting ? <p role="status">Recherche en cours…</p> : failed
          ? <><p role="status">La recherche est momentanément indisponible.</p><Link to={searchHref(query, tab, page)} reloadDocument>Réessayer</Link></>
          : !query ? <p>Saisis un mot pour commencer la recherche.</p>
          : <>
            {results?.limited && <p role="status">Tu peux utiliser NodeFriends, mais NodeWorld ne permet pas de vérifier les autres profils depuis ton compte pour le moment.</p>}
            {!hasResults && !results?.limited && <p role="status">Aucun résultat dans cette catégorie.</p>}
            {hasResults && <p className="global-search-sort">{tab === "publications" ? "Les plus récentes d’abord" : "Par ordre alphabétique"}</p>}
            <ul className="global-search-results" aria-label="Résultats">
              {results?.people.map(person => <li key={person.id}><div>
                <h2><Link to={publicProfileHref(person.id)}>{person.name}</Link></h2>
                <p>@{person.username}</p>
              </div></li>)}
              {results?.groups.map(group => <li key={group.id}><div>
                <h2><Link to={`/groupes/${group.id}`}>{group.name}</Link></h2>
                <p>{groupVisibilityLabels[group.visibility]}</p>
              </div></li>)}
              {results?.posts.map(post => <li className="global-search-post" key={post.id}>
                <span className="global-search-avatar" aria-hidden="true">{Array.from(post.author).slice(0, 2).join("").toUpperCase()}</span>
                <div>
                  <h2>{post.author}</h2>
                  <time dateTime={post.createdAt.toISOString()}>{publicationTime(post.createdAt.toISOString(), now)}</time>
                  <p>{post.excerpt.before}<mark>{post.excerpt.match}</mark>{post.excerpt.after}</p>
                  <Link to={`/publications/${post.id}`} aria-label={`Ouvrir la publication de ${post.author}`}>Ouvrir la publication</Link>
                </div>
              </li>)}
            </ul>
            {(page > 1 || results?.more) && <nav className="global-search-pages" aria-label="Pages de résultats">
              {page > 1 && <Link to={searchHref(query, tab, page - 1)}>Page précédente</Link>}
              {results?.more && <Link to={searchHref(query, tab, page + 1)}>Page suivante</Link>}
            </nav>}
          </>}
      </section>
    </main>
  </MemberNavigation>;
}
