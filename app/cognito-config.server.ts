/**
 * Configuration serveur de T-16.02. Pas de valeur de production implicite.
 * Les noms et la construction de l'émetteur suivent l'API NodeWorld VR.
 */
export interface CognitoConfig {
  issuer: string;
  clientId: string;
  domain?: string;
  jwksUrl: string;
}

const keys = [
  "COGNITO_REGION",
  "COGNITO_USER_POOL_ID",
  "COGNITO_WEB_CLIENT_ID",
  "COGNITO_DOMAIN",
  "COGNITO_ISSUER",
  "COGNITO_JWKS_URL",
] as const;

type Key = (typeof keys)[number];

function validateHttpUrl(key: Key, value: string): void {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Configuration Cognito : ${key} doit être une URL HTTP(S) absolue.`);
  }
  if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error(`Configuration Cognito : ${key} doit être une URL HTTP(S) sans identifiants, paramètres ni fragment.`);
  }
}

/** Renvoie null si le SSO n'est pas configuré, et refuse une configuration partielle. */
export function readCognitoConfig(env: Readonly<Record<string, string | undefined>> = process.env): CognitoConfig | null {
  const values = Object.fromEntries(keys.map(key => [key, env[key]?.trim() || undefined])) as Record<Key, string | undefined>;
  if (keys.every(key => values[key] === undefined)) return null;

  const region = values.COGNITO_REGION;
  const pool = values.COGNITO_USER_POOL_ID;
  const clientId = values.COGNITO_WEB_CLIENT_ID;
  const explicitIssuer = values.COGNITO_ISSUER;
  const missing: Key[] = [];

  if (!clientId) missing.push("COGNITO_WEB_CLIENT_ID");
  if (!explicitIssuer && !region) missing.push("COGNITO_REGION");
  if (!explicitIssuer && !pool) missing.push("COGNITO_USER_POOL_ID");
  if (missing.length) {
    throw new Error(`Configuration Cognito incomplète : ${missing.join(", ")}.`);
  }
  if (!clientId) throw new Error("Configuration Cognito : COGNITO_WEB_CLIENT_ID requis.");
  if (/\s/.test(clientId)) {
    throw new Error("Configuration Cognito : COGNITO_WEB_CLIENT_ID invalide.");
  }

  if (!explicitIssuer && (!/^[a-z0-9-]+$/.test(region!) || !/^[a-zA-Z0-9_-]+$/.test(pool!))) {
    throw new Error("Configuration Cognito : région ou identifiant du pool invalide.");
  }
  const issuer = explicitIssuer ?? `https://cognito-idp.${region}.amazonaws.com/${pool}`;
  validateHttpUrl("COGNITO_ISSUER", issuer);
  const jwksUrl = values.COGNITO_JWKS_URL ?? `${issuer.replace(/\/$/, "")}/.well-known/jwks.json`;
  validateHttpUrl("COGNITO_JWKS_URL", jwksUrl);

  return { issuer, clientId, domain: values.COGNITO_DOMAIN, jwksUrl };
}
