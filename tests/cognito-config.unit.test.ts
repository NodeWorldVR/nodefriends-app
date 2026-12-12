import { describe, expect, it } from "vitest";
import { readCognitoConfig } from "../app/cognito-config.server";

describe("T-16.02 · environnement Cognito NodeWorld", () => {
  it("n'invente aucun fournisseur quand le modèle est vide", () => {
    expect(readCognitoConfig({ COGNITO_REGION: " ", COGNITO_WEB_CLIENT_ID: "" })).toBeNull();
  });

  it("construit l'émetteur et les JWKS du pool fourni", () => {
    expect(readCognitoConfig({
      COGNITO_REGION: " eu-west-3 ",
      COGNITO_USER_POOL_ID: "eu-west-3_TEST",
      COGNITO_WEB_CLIENT_ID: "test-client",
      COGNITO_DOMAIN: "test.auth.eu-west-3.amazoncognito.com",
    })).toEqual({
      issuer: "https://cognito-idp.eu-west-3.amazonaws.com/eu-west-3_TEST",
      clientId: "test-client",
      domain: "test.auth.eu-west-3.amazoncognito.com",
      jwksUrl: "https://cognito-idp.eu-west-3.amazonaws.com/eu-west-3_TEST/.well-known/jwks.json",
    });
  });

  it("accepte un fournisseur de test explicitement configuré", () => {
    expect(readCognitoConfig({
      COGNITO_ISSUER: "http://127.0.0.1:8080/issuer",
      COGNITO_JWKS_URL: "http://127.0.0.1:8080/keys",
      COGNITO_WEB_CLIENT_ID: "fixture",
    })).toMatchObject({
      issuer: "http://127.0.0.1:8080/issuer",
      jwksUrl: "http://127.0.0.1:8080/keys",
    });
  });

  it("refuse une configuration partielle sans reproduire les valeurs saisies", () => {
    expect(() => readCognitoConfig({ COGNITO_USER_POOL_ID: "fixture-privee" }))
      .toThrow(/^Configuration Cognito incomplète : COGNITO_WEB_CLIENT_ID, COGNITO_REGION\.$/);
  });

  it.each([
    { COGNITO_ISSUER: "file:///tmp/test", COGNITO_WEB_CLIENT_ID: "fixture" },
    { COGNITO_ISSUER: "https://name:password@issuer.example", COGNITO_WEB_CLIENT_ID: "fixture" },
    { COGNITO_REGION: "eu-west-3/other", COGNITO_USER_POOL_ID: "test", COGNITO_WEB_CLIENT_ID: "fixture" },
    { COGNITO_ISSUER: "https://issuer.example", COGNITO_JWKS_URL: "/relative", COGNITO_WEB_CLIENT_ID: "fixture" },
  ])("rejette une configuration invalide", environment => {
    expect(() => readCognitoConfig(environment)).toThrow(/^Configuration Cognito :/);
  });
});
