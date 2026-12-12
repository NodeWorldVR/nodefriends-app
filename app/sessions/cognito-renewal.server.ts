import { ResponseBodyError, refreshTokenGrant, type Configuration } from "openid-client";

export interface CognitoSessionTokens {
  readonly issuer: string;
  readonly subject: string;
  readonly idToken: string;
  /** Date d'expiration annoncée dans le jeton d'identité Cognito. */
  readonly idTokenExpiresAt: Date;
  readonly refreshToken?: string;
}

export type CognitoRenewal =
  | { kind: "signed-out" }
  | { kind: "sign-in-required" }
  | { kind: "active"; tokens: CognitoSessionTokens }
  | { kind: "renewed"; tokens: CognitoSessionTokens };

/**
 * À utiliser uniquement pour une session locale encore présente.
 * La durée du refresh est fixée par Cognito, jamais par un défaut NodeFriends.
 * Ne jamais sérialiser le résultat dans le navigateur.
 */
export async function renewCognitoSessionIfNeeded(
  configuration: Configuration,
  session: CognitoSessionTokens | null,
  now = new Date(),
): Promise<CognitoRenewal> {
  if (!session) return { kind: "signed-out" };
  if (!Number.isFinite(now.getTime()) || !Number.isFinite(session.idTokenExpiresAt.getTime())) {
    throw new Error("Dates de session Cognito invalides.");
  }
  if (session.idTokenExpiresAt > now) return { kind: "active", tokens: session };
  if (!session.refreshToken) return { kind: "sign-in-required" };

  let renewed;
  try {
    renewed = await refreshTokenGrant(configuration, session.refreshToken);
  } catch (error) {
    if (error instanceof ResponseBodyError && error.error === "invalid_grant") {
      return { kind: "sign-in-required" };
    }
    // Une panne ne devient ni une session valide ni une révocation définitive.
    throw new Error("Renouvellement Cognito indisponible.");
  }

  const claims = renewed.claims();
  if (!renewed.id_token || !claims || claims.iss !== session.issuer || claims.sub !== session.subject ||
      typeof claims.exp !== "number") {
    throw new Error("Le renouvellement Cognito ne confirme pas l’identité de la session.");
  }
  const idTokenExpiresAt = new Date(claims.exp * 1_000);
  if (!Number.isFinite(idTokenExpiresAt.getTime()) || idTokenExpiresAt <= now) {
    throw new Error("Cognito n’a pas fourni de jeton d’identité encore valide.");
  }
  return {
    kind: "renewed",
    tokens: {
      issuer: claims.iss,
      subject: claims.sub,
      idToken: renewed.id_token,
      idTokenExpiresAt,
      refreshToken: renewed.refresh_token ?? session.refreshToken,
    },
  };
}
