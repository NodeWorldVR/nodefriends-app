import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { demoSrpChallenge } from "./demo-nodeworld-srp.mjs";

export const demoPool = "us-east-1_NodeFriendsDemo";
export const demoClient = "demo-local";
const password = "Demo-NodeFriends-2026!";
const ttl = 60 * 60;
const opaque = () => randomBytes(32).toString("base64url");
const challengePattern = /^[A-Za-z0-9_-]{43,128}$/;
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const unauthorized = () => json({ error: "unauthorized" }, 401);

function slots() {
  const state = new Map();
  return {
    create(data, lifetime = 120_000) {
      for (const [k, item] of state) if (item.expiry < Date.now()) state.delete(k);
      if (state.size >= 256) return null;
      const key = opaque();
      state.set(key, { data, expiry: Date.now() + lifetime });
      return key;
    },
    read(key, consume = false) {
      const row = state.get(key);
      if (consume) state.delete(key);
      return row && row.expiry >= Date.now() ? row.data : null;
    },
  };
}

export function makeDemoAuth(people, issuer) {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const kid = "demo-nodeworld";
  const jwk = { ...publicKey.export({ format: "jwk" }), kid, use: "sig", alg: "RS256" };
  const prompts = slots(), handoffs = slots(), codes = slots(), activeIds = new Map(), refresh = slots();
  const inputs = new Map(Object.values(people).map(p => [p.email, p]));
  const pool = demoPool.split("_")[1];
  const b64 = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  function jwt(person, kind, nonce) {
    const now = Math.floor(Date.now() / 1000);
    const claims = { sub: person.id, iss: issuer, iat: now, exp: now + ttl, auth_time: now,
      token_use: kind, username: person.username, "cognito:username": person.username,
      ...(kind === "id" ? { aud: demoClient, email: person.email, ...(nonce ? { nonce } : {}) } : { client_id: demoClient }) };
    const unsigned = b64({ alg: "RS256", kid, typ: "JWT" }) + "." + b64(claims);
    const token = unsigned + "." + sign("RSA-SHA256", Buffer.from(unsigned), privateKey).toString("base64url");
    if (kind === "id") {
      for (const [value, row] of activeIds) if (row.exp <= now) activeIds.delete(value);
      activeIds.set(token, { name: person.username, exp: claims.exp });
    }
    return token;
  }
  function tokens(person, nonce) {
    return { idToken: jwt(person, "id", nonce), accessToken: jwt(person, "access"),
      refreshToken: refresh.create(person, 8 * 60 * 60 * 1000), expiresIn: ttl };
  }
  const rejected = () => json({ __type: "NotAuthorizedException", message: "Incorrect username or password." }, 400);
  return {
    username(value) {
      const row = activeIds.get(value);
      return row && row.exp > Date.now() / 1000 ? row.name : null;
    },
    discovery(frontOrigin) {
      return json({ issuer, authorization_endpoint: frontOrigin + "/__demo/authorize",
        token_endpoint: issuer + "/token", jwks_uri: issuer + "/keys", response_types_supported: ["code"],
        id_token_signing_alg_values_supported: ["RS256"], code_challenge_methods_supported: ["S256"],
        token_endpoint_auth_methods_supported: ["none"], subject_types_supported: ["public"] });
    },
    keys: () => json({ keys: [jwk] }),
    authorize(query, callback) {
      const state = query.get("state"), nonce = query.get("nonce"), proof = query.get("code_challenge");
      if (query.get("client_id") !== demoClient || query.get("redirect_uri") !== callback ||
          query.get("response_type") !== "code" || query.get("code_challenge_method") !== "S256" ||
          ![state, nonce, proof].every(x => x && challengePattern.test(x))) return null;
      const ticket = handoffs.create({ state, nonce, proof, callback });
      return ticket && ("/gate?return=" + encodeURIComponent(ticket));
    },
    finish(ticket, username) {
      const person = typeof username === "string" && Object.hasOwn(people, username) ? people[username] : null;
      if (!person) return unauthorized();
      const tx = handoffs.read(ticket, true);
      if (!tx) return unauthorized();
      const code = codes.create({ ...tx, person });
      if (!code) return json({ error: "unavailable" }, 503);
      const url = new URL(tx.callback);
      url.searchParams.set("code", code);
      url.searchParams.set("state", tx.state);
      return json({ url: url.href });
    },
    token(fields) {
      if (fields.get("client_id") !== demoClient) return json({ error: "invalid_client" }, 400);
      let person, nonce;
      if (fields.get("grant_type") === "authorization_code") {
        const tx = codes.read(fields.get("code"), true);
        const verifier = fields.get("code_verifier");
        if (!tx || fields.get("redirect_uri") !== tx.callback || !verifier || !challengePattern.test(verifier) ||
            createHash("sha256").update(verifier).digest("base64url") !== tx.proof) return json({ error: "invalid_grant" }, 400);
        ({ person, nonce } = tx);
      } else if (fields.get("grant_type") === "refresh_token") {
        person = refresh.read(fields.get("refresh_token"), true);
      }
      if (!person) return json({ error: "invalid_grant" }, 400);
      const result = tokens(person, nonce);
      return json({ access_token: result.accessToken, id_token: result.idToken, refresh_token: result.refreshToken,
        expires_in: result.expiresIn, token_type: "Bearer" });
    },
    cognito(operation, fields) {
      if (fields.ClientId !== demoClient) return rejected();
      if (operation === "InitiateAuth" && fields.AuthFlow === "USER_SRP_AUTH") {
        const email = fields.AuthParameters?.USERNAME;
        const person = typeof email === "string" ? inputs.get(email.trim().toLowerCase()) : null;
        if (!person) return rejected();
        const srp = demoSrpChallenge(pool, person.username, password, fields.AuthParameters?.SRP_A);
        const session = srp && prompts.create({ srp, person });
        return session ? json({ ChallengeName: "PASSWORD_VERIFIER", ChallengeParameters: srp.parameters, Session: session }) : rejected();
      }
      if (operation === "RespondToAuthChallenge" && fields.ChallengeName === "PASSWORD_VERIFIER") {
        const prompt = prompts.read(fields.Session, true);
        if (!prompt?.srp.verify(fields.ChallengeResponses)) return rejected();
        const result = tokens(prompt.person);
        return json({ AuthenticationResult: { AccessToken: result.accessToken, IdToken: result.idToken,
          RefreshToken: result.refreshToken, TokenType: "Bearer", ExpiresIn: result.expiresIn } });
      }
      return rejected();
    },
  };
}
