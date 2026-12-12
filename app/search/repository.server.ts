import { Prisma } from "../generated/prisma/client.js";
import { closedProfiles } from "../closure/repository.server";
import { canReadGroupPublication, type GroupRole, type GroupVisibility } from "../groups/groups";
import { miniProfile } from "../profiles/public-profile.server";
import { canReadPersonalPublication, type PublicationAudience } from "../publications/audience";
import { nodeWorldVerifiedPublicationIdentity, type PublicationViewer } from "../publications/repository.server";
import { getNodeFriendsDb } from "../sessions/prisma.server";
import { combiningDiacritics, foldSearch, resultPageSize, searchExcerpt, type SearchTab } from "./search";

import { isTopicQuery } from "./topics";

type Identity = Awaited<ReturnType<typeof nodeWorldVerifiedPublicationIdentity>>;
type Group = { id: string; name: string; visibility: GroupVisibility };
type Person = { id: string; name: string; username: string };
type Candidate = { id: string; authorId: string; audience: PublicationAudience; groupId: string | null;
  visibility: GroupVisibility | null; role: GroupRole | null; createdAt: Date };
type Post = { id: string; author: string; createdAt: Date; excerpt: NonNullable<ReturnType<typeof searchExcerpt>> };
type Results = { groups: Group[]; people: Person[]; posts: Post[]; more: boolean; limited: boolean };
const batchSize = 32;
const folded = (column: Prisma.Sql) => Prisma.sql`lower(regexp_replace(normalize(${column}, NFD), ${combiningDiacritics}, '', 'g'))`;
const matches = (column: Prisma.Sql, needle: string) => Prisma.sql`strpos(${folded(column)}, ${needle}) > 0`;
const groups = Prisma.sql`FROM nodefriends_groups g WHERE g.ready`;
const activeMember = Prisma.sql`FROM nodefriends_public_identities i
  JOIN nodefriends_beta_invites b ON b.user_id = i.user_id
  LEFT JOIN nodefriends_profile_details d ON d.user_id = i.user_id
  WHERE NOT EXISTS (SELECT 1 FROM nodefriends_closures c WHERE c.user_id = i.user_id AND c.cancelled_at IS NULL)`;
const displayName = Prisma.sql`COALESCE(NULLIF(btrim(d.display_name), ''), i.username)`;
function postScope(userId: string) {
  return Prisma.sql`FROM nodefriends_publications p
    LEFT JOIN nodefriends_groups g ON g.id = p.group_id
    LEFT JOIN nodefriends_group_members m ON m.group_id = g.id AND m.user_id = ${userId}::uuid
    WHERE p.hidden_by_report_id IS NULL AND p.removed_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM nodefriends_closures c WHERE c.user_id = p.author_id AND c.cancelled_at IS NULL)
      AND (p.group_id IS NULL OR (g.ready AND (g.visibility = 'OPEN' OR m.role IS NOT NULL)))`;
}
const pickPost = Prisma.sql`p.id, p.author_id AS "authorId", p.audience, p.group_id AS "groupId",
  g.visibility, m.role, p.created_at AS "createdAt"`;

function mayRead(p: Candidate, identity: Identity | undefined) {
  if (!identity) return false;
  return p.groupId
    ? Boolean(p.visibility && canReadGroupPublication(p.visibility, p.role, identity.access))
    : canReadPersonalPublication(p.audience, identity.access);
}

export async function searchVisible(tab: SearchTab, query: string, page: number, viewer: PublicationViewer, api: URL, signal: AbortSignal): Promise<Results> {
  const result: Results = { groups: [], people: [], posts: [], more: false, limited: false };
  const needle = foldSearch(query);
  const exactTopic = tab === "publications" && isTopicQuery(query);
  if (!needle.trim() || needle.includes("\0")) return result;
  const db = getNodeFriendsDb();
  if (!db) throw new Error("Recherche indisponible.");
  const offset = (page - 1) * resultPageSize;

  if (tab === "groupes") {
    const rows = await db.$queryRaw<Group[]>`SELECT g.id, g.name, g.visibility ${groups}
      AND ${matches(Prisma.sql`g.name`, needle)}
      ORDER BY ${folded(Prisma.sql`g.name`)} COLLATE "C", g.id OFFSET ${offset} LIMIT ${resultPageSize + 1}`;
    return { ...result, groups: rows.slice(0, resultPageSize), more: rows.length > resultPageSize };
  }

  const deadline = AbortSignal.any([signal, AbortSignal.timeout(8_000)]);
  const bounded: typeof fetch = (input, init) => fetch(input, { ...init,
    signal: init?.signal ? AbortSignal.any([deadline, init.signal]) : deadline });
  // Un état lié à un compte ou à une panne ne dépend jamais de l’existence d’un résultat privé.
  const health = await bounded(new URL("profiles/me", api), {
    redirect: "error", cache: "no-store",
    headers: { Authorization: "Bearer " + viewer.idToken, Accept: "application/json" },
  });
  const own = health.ok ? await health.json() as { user?: { id?: unknown }; waitlisted?: unknown; banned?: unknown } | null : null;
  if (own?.user?.id !== viewer.userId || own.banned) throw new Error("Recherche indisponible.");
  const waitlisted = own.waitlisted === true;
  result.limited = waitlisted;
  const seen = new Map<string, Identity>();
  async function check(ids: string[]) {
    const pending = [...new Set(ids)].filter(id => !seen.has(id));
    for (let start = 0; start < pending.length; start += 8) {
      deadline.throwIfAborted();
      await Promise.all(pending.slice(start, start + 8).map(async id => {
        seen.set(id, id === viewer.userId
          ? { access: "author", label: "Toi" }
          : await nodeWorldVerifiedPublicationIdentity(api, viewer, id, bounded));
      }));
      deadline.throwIfAborted();
    }
  }

  // Compter pour la pagination uniquement ce que ce lecteur peut ouvrir, pas les candidats.
  let remaining = offset;
  if (tab === "membres") {
    let cursor: { id: string; sortName: string } | undefined;
    while (result.people.length <= resultPageSize) {
      deadline.throwIfAborted();
      const names: Array<{ id: string; sortName: string }> = await db.$queryRaw`
        SELECT i.user_id AS id, ${folded(displayName)} AS "sortName" ${activeMember}
        AND (${matches(displayName, needle)} OR ${matches(Prisma.sql`i.username`, needle)})
        ${waitlisted ? Prisma.sql`AND i.user_id = ${viewer.userId}::uuid` : Prisma.empty}
        ${cursor ? Prisma.sql`AND ((${folded(displayName)}) COLLATE "C", i.user_id) > (${cursor.sortName}::text COLLATE "C", ${cursor.id}::uuid)` : Prisma.empty}
        ORDER BY ${folded(displayName)} COLLATE "C", i.user_id LIMIT ${batchSize}`;
      if (!names.length) break;
      cursor = names[names.length - 1];
      await check(names.map(person => person.id));
      for (const { id } of names) {
        const access = seen.get(id)?.access;
        if (access !== "author" && access !== "other" && access !== "friend") continue;
        const person = await miniProfile(id);
        if (!person || ![person.displayName, person.username].some(value => foldSearch(value).includes(needle))) continue;
        if (remaining > 0) { remaining--; continue; }
        result.people.push({ id, name: person.displayName, username: person.username });
        if (result.people.length > resultPageSize) break;
      }
      if (names.length < batchSize) break;
    }
    const closed = await closedProfiles(result.people.map(person => person.id), db);
    result.people = result.people.filter(person => !closed.has(person.id));
    result.more = result.people.length > resultPageSize;
    result.people = result.people.slice(0, resultPageSize);
    return result;
  }

  async function currentPosts(ids: string[]) {
    const current = ids.length ? await db!.$queryRaw<(Candidate & { body: string })[]>`SELECT ${pickPost}, p.body ${postScope(viewer.userId)}
      AND p.id IN (${Prisma.join(ids.map(id => Prisma.sql`${id}::uuid`))})
      ORDER BY p.created_at DESC, p.id DESC` : [];
    return current.flatMap(row => {
      const identity = seen.get(row.authorId);
      if (!identity || !mayRead(row, identity)) return [];
      const excerpt = searchExcerpt(row.body, needle, exactTopic);
      return excerpt ? [{ id: row.id, author: identity.label, createdAt: row.createdAt, excerpt }] : [];
    });
  }
  let cursor: Pick<Candidate, "id" | "createdAt"> | undefined;
  while (result.posts.length <= resultPageSize) {
    deadline.throwIfAborted();
    const rows: Candidate[] = await db.$queryRaw`SELECT ${pickPost} ${postScope(viewer.userId)}
      AND ${exactTopic ? Prisma.sql`strpos(p.body, '#') > 0` : matches(Prisma.sql`p.body`, needle)}
      ${waitlisted ? Prisma.sql`AND p.author_id = ${viewer.userId}::uuid` : Prisma.empty}
      ${cursor ? Prisma.sql`AND (p.created_at, p.id) < (${cursor.createdAt.toISOString()}::timestamptz, ${cursor.id}::uuid)` : Prisma.empty}
      ORDER BY p.created_at DESC, p.id DESC LIMIT ${batchSize}`;
    if (!rows.length) break;
    cursor = rows[rows.length - 1];
    await check(rows.map(row => row.authorId));
    const permitted = rows.filter(row => mayRead(row, seen.get(row.authorId))).map(row => row.id);
    // Recharge la version actuelle et ses droits après les vérifications réseau.
    if (permitted.length) {
      for (const post of await currentPosts(permitted)) {
        if (remaining > 0) { remaining--; continue; }
        result.posts.push(post);
        if (result.posts.length > resultPageSize) break;
      }
    }
    if (rows.length < batchSize) break;
  }
  // Une perte de droit dans un lot précédent ne doit pas survivre à la réponse.
  result.posts = await currentPosts(result.posts.map(post => post.id));
  result.more = result.posts.length > resultPageSize;
  result.posts = result.posts.slice(0, resultPageSize);
  return result;
}
