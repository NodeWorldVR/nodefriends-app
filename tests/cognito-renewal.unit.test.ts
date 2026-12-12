import { Configuration, None, customFetch, type CustomFetch } from "openid-client";
import { describe, expect, it, vi } from "vitest";
import { renewCognitoSessionIfNeeded, type CognitoSessionTokens } from "../app/sessions/cognito-renewal.server";

const issuer = "https://issuer.example";
const now = new Date("2026-12-07T12:00:00Z");
const fixture: CognitoSessionTokens = {
  issuer, subject: "compte-fictif", idToken: "fixture-id-token",
  idTokenExpiresAt: new Date("2026-12-07T11:59:00Z"), refreshToken: "fixture-refresh-token",
};

function configured(fetcher: CustomFetch) {
  const config = new Configuration({
    issuer, token_endpoint: issuer + "/token", response_types_supported: ["code"],
  }, "test-app", { token_endpoint_auth_method: "none" }, None());
  config[customFetch] = fetcher;
  return config;
}

describe("T-16.02 · renouvellement Cognito côté serveur", () => {
  it("ne renouvelle jamais après déconnexion", async () => {
    const fetcher = vi.fn<CustomFetch>();
    expect(await renewCognitoSessionIfNeeded(configured(fetcher), null, now)).toEqual({ kind: "signed-out" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("n'appelle pas Cognito tant que le jeton d'identité est valide", async () => {
    const fetcher = vi.fn<CustomFetch>();
    const active = { ...fixture, idTokenExpiresAt: new Date(now.getTime() + 1_000) };
    expect(await renewCognitoSessionIfNeeded(configured(fetcher), active, now)).toEqual({ kind: "active", tokens: active });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("demande une nouvelle connexion si le refresh manque", async () => {
    const fetcher = vi.fn<CustomFetch>();
    expect(await renewCognitoSessionIfNeeded(configured(fetcher), { ...fixture, refreshToken: undefined }, now))
      .toEqual({ kind: "sign-in-required" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("traduit invalid_grant en reconnexion et ne renvoie pas le jeton révoqué", async () => {
    const fetcher = vi.fn<CustomFetch>().mockResolvedValue(
      Response.json({ error: "invalid_grant" }, { status: 400 }),
    );
    expect(await renewCognitoSessionIfNeeded(configured(fetcher), fixture, now)).toEqual({ kind: "sign-in-required" });
    const [url, options] = fetcher.mock.calls[0];
    expect(String(url)).toBe(issuer + "/token");
    expect(new URLSearchParams(String(options?.body)).get("grant_type")).toBe("refresh_token");
  });

  it("distingue une panne et ne révèle aucun détail de l'appel au fournisseur", async () => {
    const fetcher = vi.fn<CustomFetch>().mockRejectedValue(new Error("détail confidentiel de fixture"));
    await expect(renewCognitoSessionIfNeeded(configured(fetcher), fixture, now))
      .rejects.toThrow(/^Renouvellement Cognito indisponible\.$/);
  });
});
