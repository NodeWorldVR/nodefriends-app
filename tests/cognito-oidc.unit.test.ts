import { afterEach, describe, expect, it, vi } from "vitest";
import {
  discoverCognitoOidc,
  readCognitoOidcSettings,
  startCognitoAuthorization,
} from "../app/cognito-oidc.server";

const settings = {
  COGNITO_REGION: "eu-west-3",
  COGNITO_USER_POOL_ID: "eu-west-3_TEST",
  COGNITO_WEB_CLIENT_ID: "nodefriends-fixture",
  COGNITO_REDIRECT_URI: "https://nodefriends.example/auth/callback",
  COGNITO_CLIENT_AUTH_METHOD: "none",
};

describe("T-16.02 · client OIDC serveur", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("n'invente ni client, ni URL de retour, ni mode d'authentification", () => {
    expect(readCognitoOidcSettings({})).toBeNull();
    expect(() => readCognitoOidcSettings({ ...settings, COGNITO_REDIRECT_URI: "" })).toThrow(/COGNITO_REDIRECT_URI/);
    expect(() => readCognitoOidcSettings({ ...settings, COGNITO_CLIENT_AUTH_METHOD: "" })).toThrow(/COGNITO_CLIENT_AUTH_METHOD/);
  });

  it("exige HTTPS et une URL de retour sans paramètres ni fragment", () => {
    for (const candidate of [
      "http://nodefriends.example/auth/callback",
      "https://nodefriends.example/auth/callback?test=1",
      "https://nodefriends.example/auth/callback#fragment",
    ]) {
      expect(() => readCognitoOidcSettings({ ...settings, COGNITO_REDIRECT_URI: candidate })).toThrow(/COGNITO_REDIRECT_URI/);
    }
  });

  it("refuse un secret sur un client public et exige le secret si le client est confidentiel", () => {
    expect(() => readCognitoOidcSettings({ ...settings, COGNITO_CLIENT_SECRET: "fixture" })).toThrow(/client public/);
    expect(() => readCognitoOidcSettings({ ...settings, COGNITO_CLIENT_AUTH_METHOD: "client_secret_basic" }))
      .toThrow(/COGNITO_CLIENT_SECRET/);
  });

  it("découvre le fournisseur configuré et génère une transaction unique avec PKCE S256", async () => {
    const config = readCognitoOidcSettings(settings)!;
    const provider = "https://auth.example";
    const fetch = vi.fn(async (_input: RequestInfo | URL) => Response.json({
      issuer: config.issuer,
      authorization_endpoint: provider + "/oauth2/authorize",
      token_endpoint: provider + "/oauth2/token",
      jwks_uri: config.issuer + "/.well-known/jwks.json",
      response_types_supported: ["code"],
      id_token_signing_alg_values_supported: ["RS256"],
    }));
    vi.stubGlobal("fetch", fetch);

    const discovered = await discoverCognitoOidc(config);
    const first = await startCognitoAuthorization(discovered, config.redirectUri);
    const second = await startCognitoAuthorization(discovered, config.redirectUri);

    expect(fetch).toHaveBeenCalledOnce();
    expect(String(fetch.mock.calls[0]?.[0])).toBe(config.issuer + "/.well-known/openid-configuration");
    expect(first.authorizationUrl.origin).toBe(provider);
    expect(first.authorizationUrl.searchParams.get("redirect_uri")).toBe(config.redirectUri.href);
    expect(first.authorizationUrl.searchParams.get("client_id")).toBe(config.clientId);
    expect(first.authorizationUrl.searchParams.get("scope")).toBe("openid");
    expect(first.authorizationUrl.searchParams.get("code_challenge_method")).toBe("S256");
    expect(first.authorizationUrl.searchParams.get("code_challenge")).not.toBe(first.transaction.codeVerifier);
    expect(first.authorizationUrl.searchParams.get("state")).toBe(first.transaction.state);
    expect(first.authorizationUrl.searchParams.get("nonce")).toBe(first.transaction.nonce);
    expect(second.transaction.state).not.toBe(first.transaction.state);
    expect(second.transaction.nonce).not.toBe(first.transaction.nonce);
    expect(second.transaction.codeVerifier).not.toBe(first.transaction.codeVerifier);
  });
});
