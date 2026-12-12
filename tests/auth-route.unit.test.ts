import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { openSession, readSessionKey, sealSession } from "../app/sessions/cipher.server";
import { parseWelcomeChoice, postLoginDestination, safeReturnPath } from "../app/sessions/return-path";

describe("T-16.02 · retour interne et session chiffrée", () => {
  it.each([
    "https://example.test/fil", "//example.test/fil", "/\\example.test/fil", "/%2fexample.test",
    "/section/..//example.test", "/%0aevil", "/fil\n",
  ])("rejette une destination ambiguë ou externe (%s)", path => {
    expect(safeReturnPath(path)).toBeNull();
  });

  it("conserve un lien local autorisé et retrouve le fil pour un lien refusé", async () => {
    const canRead = async (path: string) => path === "/post/1";
    expect(await postLoginDestination("/post/1?focus=commentaires#x", canRead)).toBe("/post/1?focus=commentaires");
    expect(await postLoginDestination("/post/2", canRead)).toBe("/fil");
    expect(await postLoginDestination("//example.test", canRead)).toBe("/fil");
  });

  it("chiffre les jetons et refuse la lecture hors du compte auquel l'enveloppe est liée", () => {
    const key = readSessionKey(randomBytes(32).toString("base64url"));
    const tokens = { issuer: "https://example.test", subject: "compte-test", idToken: "fixture-id-token",
      refreshToken: "fixture-refresh-token", idTokenExpiresAt: new Date("2026-12-07T12:00:00Z") };
    const envelope = sealSession(key, "id-session:compte", tokens);
    expect(envelope).not.toContain(tokens.refreshToken);
    expect(openSession(key, "id-session:compte", envelope)).toEqual(tokens);
    expect(() => openSession(key, "id-session:autre", envelope)).toThrow(/illisibles/);
    expect(() => openSession(randomBytes(32), "id-session:compte", envelope)).toThrow(/illisibles/);
  });
});

it("lit un choix de bienvenue sans prendre de destination fournie par le navigateur", () => {
  const values = new FormData();
  expect(parseWelcomeChoice(values)).toBeNull();
  values.set("destination", "/recherche");
  expect(parseWelcomeChoice(values)).toBeNull();
  values.set("destination", "resume");
  expect(parseWelcomeChoice(values)).toBe("resume");
  values.append("destination", "feed");
  expect(parseWelcomeChoice(values)).toBeNull();
  values.delete("destination");
  values.set("destination", "feed");
  expect(parseWelcomeChoice(values)).toBe("feed");
});
