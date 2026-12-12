import * as oidc from "openid-client";
import { readCognitoConfig } from "./cognito-config.server";
import type { CognitoSessionTokens } from "./sessions/cognito-renewal.server";
import { resolveNodeWorldProfile } from "./sessions/beta-access.server";

type ClientAuthentication =
  | { method: "none" }
  | { method: "client_secret_basic" | "client_secret_post"; secret: string };

export interface CognitoOidcSettings {
  issuer: string;
  clientId: string;
  redirectUri: URL;
  authentication: ClientAuthentication;
}

export interface CognitoAuthorizationTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
}

function readHttpsUrl(value: string | undefined, variable: string): URL {
  // URL() may include the invalid input in its diagnostic: never propagate it.
  let url: URL;
  try {
    url = new URL(value ?? "");
  } catch {
    throw new Error(`Configuration OIDC : ${variable} doit être une URL HTTPS absolue.`);
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error(`Configuration OIDC : ${variable} doit être une URL HTTPS sans identifiants, paramètres ni fragment.`);
  }
  return url;
}

export function readCognitoOidcSettings(env: Readonly<Record<string, string | undefined>> = process.env): CognitoOidcSettings | null {
  const cognito = readCognitoConfig(env);
  const redirectUriValue = env.COGNITO_REDIRECT_URI?.trim();
  const method = env.COGNITO_CLIENT_AUTH_METHOD?.trim();
  const secret = env.COGNITO_CLIENT_SECRET;
  if (!cognito) {
    if (redirectUriValue || method || secret) {
      throw new Error("Configuration OIDC : le pool et le client Cognito ne sont pas renseignés.");
    }
    return null;
  }

  const issuer = readHttpsUrl(cognito.issuer, "COGNITO_ISSUER");
  const redirectUri = readHttpsUrl(redirectUriValue, "COGNITO_REDIRECT_URI");

  let authentication: ClientAuthentication;
  switch (method) {
    case "none":
      if (secret) throw new Error("Configuration OIDC : aucun secret ne doit être fourni pour un client public.");
      authentication = { method };
      break;
    case "client_secret_basic":
    case "client_secret_post":
      if (!secret?.trim()) throw new Error("Configuration OIDC : COGNITO_CLIENT_SECRET requis pour ce client.");
      authentication = { method, secret };
      break;
    default:
      throw new Error("Configuration OIDC : définir COGNITO_CLIENT_AUTH_METHOD selon le client Cognito retenu.");
  }
  return { issuer: issuer.href, clientId: cognito.clientId, redirectUri, authentication };
}

export async function discoverCognitoOidc(settings: CognitoOidcSettings): Promise<oidc.Configuration> {
  const authentication = settings.authentication;
  const clientAuth = authentication.method === "none"
    ? oidc.None()
    : authentication.method === "client_secret_basic"
      ? oidc.ClientSecretBasic(authentication.secret)
      : oidc.ClientSecretPost(authentication.secret);

  return oidc.discovery(
    new URL(settings.issuer),
    settings.clientId,
    {
      redirect_uris: [settings.redirectUri.href],
      token_endpoint_auth_method: authentication.method,
    },
    clientAuth,
    { execute: [oidc.enableNonRepudiationChecks] },
  );
}

/**
 * Le futur adaptateur HTTP doit conserver la transaction côté serveur, liée à
 * la session navigateur, et la consommer une fois avant le traitement du retour.
 */
export async function startCognitoAuthorization(config: oidc.Configuration, redirectUri: URL) {
  const transaction: CognitoAuthorizationTransaction = {
    state: oidc.randomState(),
    nonce: oidc.randomNonce(),
    codeVerifier: oidc.randomPKCECodeVerifier(),
  };

  const authorizationUrl = oidc.buildAuthorizationUrl(config, {
    response_type: "code",
    redirect_uri: redirectUri.href,
    scope: "openid",
    state: transaction.state,
    nonce: transaction.nonce,
    code_challenge_method: "S256",
    code_challenge: await oidc.calculatePKCECodeChallenge(transaction.codeVerifier),
  });
  return { authorizationUrl, transaction };
}

async function exchangeCognitoAuthorization(
  config: oidc.Configuration,
  redirectUri: URL,
  currentUrl: URL,
  transaction: CognitoAuthorizationTransaction,
) {
  if (
    currentUrl.origin !== redirectUri.origin ||
    currentUrl.pathname !== redirectUri.pathname ||
    currentUrl.hash || currentUrl.username || currentUrl.password
  ) {
    throw new Error("Retour OIDC différent de l’URL configurée.");
  }
  if (!transaction.state || !transaction.nonce || !transaction.codeVerifier) {
    throw new Error("Transaction OIDC manquante ou incomplète.");
  }
  const tokens = await oidc.authorizationCodeGrant(config, currentUrl, {
    expectedState: transaction.state,
    expectedNonce: transaction.nonce,
    pkceCodeVerifier: transaction.codeVerifier,
    idTokenExpected: true,
  });
  const identity = tokens.claims();
  if (!identity?.sub || !tokens.id_token) throw new Error("Identité OIDC absente.");
  if (typeof identity.exp !== "number" || !Number.isFinite(identity.exp)) throw new Error("Expiration OIDC absente.");
  return {
    issuer: identity.iss, subject: identity.sub, idToken: tokens.id_token,
    idTokenExpiresAt: new Date(identity.exp * 1_000), refreshToken: tokens.refresh_token,
  } satisfies CognitoSessionTokens;
}

export async function finishCognitoAuthorization(
  config: oidc.Configuration,
  redirectUri: URL,
  currentUrl: URL,
  transaction: CognitoAuthorizationTransaction,
) {
  // La preuve d'identité ne crée pas une session et n'accorde aucun droit de bêta.
  const { issuer, subject } = await exchangeCognitoAuthorization(config, redirectUri, currentUrl, transaction);
  return { issuer, subject };
}

/** Le jeton vérifié ne quitte le serveur que pour l'API NodeWorld explicitement configurée. */
export async function finishCognitoAuthorizationForNodeWorld(
  config: oidc.Configuration,
  redirectUri: URL,
  currentUrl: URL,
  transaction: CognitoAuthorizationTransaction,
  apiBase: URL,
  fetcher?: typeof fetch,
) {
  const { idToken } = await exchangeCognitoAuthorization(config, redirectUri, currentUrl, transaction);
  return resolveNodeWorldProfile(apiBase, idToken, fetcher);
}


export async function exchangeNodeWorldSession(
  config: oidc.Configuration,
  redirectUri: URL,
  currentUrl: URL,
  transaction: CognitoAuthorizationTransaction,
  apiBase: URL,
) {
  const tokens = await exchangeCognitoAuthorization(config, redirectUri, currentUrl, transaction);
  const profile = await resolveNodeWorldProfile(apiBase, tokens.idToken);
  return { profile, tokens };
}
