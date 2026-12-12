import { describe, expect, it } from "vitest";

const fixtureConfig = "../scripts/demo-nodeworld-config.mjs";
const { demoAccounts, demoDatabase } = await import(fixtureConfig) as {
  demoAccounts: { id: string; username: string; admin: boolean }[];
  demoDatabase: (raw?: string) => string;
};

describe("Démo NodeWorld VR isolée", () => {
  it("propose trois identités distinctes et un seul admin", () => {
    expect(demoAccounts).toHaveLength(3);
    expect(new Set(demoAccounts.map(account => account.id)).size).toBe(3);
    expect(demoAccounts.filter(account => account.admin).map(account => account.username)).toEqual(["alice"]);
  });
  it("accepte une URL de base dédiée sur 127.0.0.1", () => {
    const url = "postgresql://dev@127.0.0.1:5532/nodefriends_demo_lab";
    expect(demoDatabase(url)).toBe(url);
  });
  it.each([
    undefined,
    "postgresql://dev@127.0.0.1/nodefriends",
    "postgresql://dev@nodeworld.example/nodefriends_demo",
    "postgresql://dev@127.0.0.1/nodefriends_demo?host=example.test",
    "postgresql://dev@127.0.0.1/nodefriends_demo#autre",
    "http://127.0.0.1/nodefriends_demo",
  ])("rejette toute base hors du bac à sable : %s", value => {
    expect(() => demoDatabase(value)).toThrow("PostgreSQL local");
  });
});

const authFixture = "./fixtures/demo-nodeworld-auth.mjs";
const srpFixture = "./fixtures/demo-nodeworld-srp.mjs";

describe("Identité éphémère du front local", () => {
  it("n’autorise que le callback NodeFriends configuré en PKCE S256", async () => {
    const { makeDemoAuth } = await import(authFixture);
    const auth = makeDemoAuth({}, "https://nodeworld.example/issuer");
    const cb = "https://127.0.0.1:5310/auth/callback";
    const params = new URLSearchParams({ client_id: "demo-local", response_type: "code",
      state: "s".repeat(43), nonce: "n".repeat(43), code_challenge_method: "S256",
      code_challenge: "p".repeat(43), redirect_uri: "https://ailleurs.test/auth/callback" });
    expect(auth.authorize(params, cb)).toBeNull();
    params.set("redirect_uri", cb);
    params.set("code_challenge_method", "plain");
    expect(auth.authorize(params, cb)).toBeNull();
    params.set("code_challenge_method", "S256");
    expect(auth.authorize(params, cb)).toMatch(/^\/gate\?return=[\w-]{43}$/);
    expect(auth.username("friend-fixture-alice")).toBeNull();
    expect((await auth.finish("not-a-ticket", "alice")).status).toBe(401);
  });
  it("refuse les clés SRP invalides et les réponses non prouvées", async () => {
    const { demoSrpChallenge } = await import(srpFixture);
    for (const value of ["0", "xyz", "-1", "f".repeat(769), null]) {
      expect(demoSrpChallenge("pool", "alice", "fictif", value)).toBeNull();
    }
    const challenge = demoSrpChallenge("pool", "alice", "fictif", "4");
    expect(challenge?.parameters.USER_ID_FOR_SRP).toBe("alice");
    expect(challenge?.verify({ USERNAME: "alice", PASSWORD_CLAIM_SECRET_BLOCK: challenge.parameters.SECRET_BLOCK,
      TIMESTAMP: "Thu Dec 10 11:00:00 UTC 2026", PASSWORD_CLAIM_SIGNATURE: "A".repeat(43) + "=" })).toBe(false);
  });
});
