import type { PrismaClient } from "../generated/prisma/client.js";
import type { createNodeFriendsSessionStore } from "./store.server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type NodeWorldProfile =
  | { kind: "resolved"; userId: string }
  | { kind: "onboarding-required" | "account-suspended" | "api-denied" };

export function readNodeWorldApiUrl(input = process.env.NODEWORLD_API_URL): URL | null {
  if (!input?.trim()) return null;
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("NODEWORLD_API_URL doit être une URL HTTPS absolue.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("NODEWORLD_API_URL doit être une URL HTTPS sans identifiants, paramètres ni fragment.");
  }
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}

/** Appel côté serveur seulement, avec le jeton d'identité issu du flux OIDC vérifié. */
export async function resolveNodeWorldProfile(
  apiBase: URL,
  verifiedIdToken: string,
  fetcher: typeof fetch = fetch,
): Promise<NodeWorldProfile> {
  const validatedBase = readNodeWorldApiUrl(apiBase.href);
  if (!validatedBase || !verifiedIdToken) throw new Error("Identité ou API NodeWorld absente.");
  const response = await fetcher(new URL("profiles/me", validatedBase), {
    method: "GET",
    redirect: "error",
    cache: "no-store",
    headers: { Authorization: `Bearer ${verifiedIdToken}`, Accept: "application/json" },
  });

  if (response.status === 401 || response.status === 403) return { kind: "api-denied" };
  if (!response.ok) throw new Error("L’API NodeWorld ne répond pas au contrôle du profil.");
  const data = await response.json() as { onboardingRequired?: unknown; banned?: unknown; user?: { id?: unknown } | null } | null;
  if (data?.onboardingRequired === true) return { kind: "onboarding-required" };
  if (data?.banned === true) return { kind: "account-suspended" };
  if (data?.onboardingRequired !== false || typeof data?.user?.id !== "string" || !uuidPattern.test(data.user.id)) {
    throw new Error("Réponse de profil NodeWorld invalide.");
  }
  // Aucun champ de profil ou d'admission au jeu VR n'est conservé.
  return { kind: "resolved", userId: data.user.id.toLowerCase() };
}

export function createBetaInviteStore(prisma: Pick<PrismaClient, "nodeFriendsBetaInvite">) {
  return {
    async isInvited(nodeWorldUserId: string) {
      if (!uuidPattern.test(nodeWorldUserId)) return false;
      const invitation = await prisma.nodeFriendsBetaInvite.findUnique({
        where: { userId: nodeWorldUserId.toLowerCase() },
        select: { userId: true },
      });
      return invitation !== null;
    },
  };
}

export async function issueInvitedSession(
  profile: NodeWorldProfile,
  invitations: ReturnType<typeof createBetaInviteStore>,
  sessions: Pick<ReturnType<typeof createNodeFriendsSessionStore>, "issueSession">,
  expiresAt: Date,
) {
  if (profile.kind !== "resolved") return { kind: profile.kind } as const;
  if (!await invitations.isInvited(profile.userId)) return { kind: "not-invited" } as const;
  return { kind: "admitted", token: await sessions.issueSession(profile.userId, expiresAt) } as const;
}
