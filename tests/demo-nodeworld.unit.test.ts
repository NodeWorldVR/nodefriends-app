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
