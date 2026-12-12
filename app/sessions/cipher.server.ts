import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import type { CognitoSessionTokens } from "./cognito-renewal.server";

export function readSessionKey(input: string | undefined) {
  if (!input || !/^[A-Za-z0-9_-]{43}$/.test(input)) throw new Error("NODEFRIENDS_SESSION_KEY doit contenir 32 octets en base64url.");
  const key = Buffer.from(input, "base64url");
  if (key.length !== 32 || key.toString("base64url") !== input) throw new Error("NODEFRIENDS_SESSION_KEY invalide.");
  return key;
}

export function sealSession(key: Buffer, binding: string, value: CognitoSessionTokens) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(binding));
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), body.toString("base64url")].join(".");
}

export function openSession(key: Buffer, binding: string, envelope: string): CognitoSessionTokens {
  try {
    const [version, iv, tag, body, extra] = envelope.split(".");
    const nonce = Buffer.from(iv, "base64url");
    const auth = Buffer.from(tag, "base64url");
    if (version !== "v1" || extra !== undefined || nonce.length !== 12 || auth.length !== 16 || !body) throw new Error();
    const decipher = createDecipheriv("aes-256-gcm", key, nonce);
    decipher.setAAD(Buffer.from(binding));
    decipher.setAuthTag(auth);
    const value = JSON.parse(Buffer.concat([decipher.update(Buffer.from(body, "base64url")), decipher.final()]).toString("utf8"));
    const idTokenExpiresAt = new Date(value.idTokenExpiresAt);
    if (!value.issuer || !value.subject || !value.idToken || !value.refreshToken || !Number.isFinite(idTokenExpiresAt.getTime()) ||
        [value.issuer, value.subject, value.idToken, value.refreshToken].some(value => typeof value !== "string")) throw new Error();
    return { issuer: value.issuer, subject: value.subject, idToken: value.idToken, refreshToken: value.refreshToken, idTokenExpiresAt };
  } catch {
    throw new Error("Identifiants de session illisibles.");
  }
}
