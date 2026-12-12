import { describe, expect, it } from "vitest";
import { parseAccountIdentity } from "../app/sessions/account-identity";

describe("Identifiants privés du compte commun", () => {
  const account = { id: "moi", username: "alice", email: "Alice@example.test", password: "inutile", birthDate: "2000-01-01" };
  it("projette uniquement le pseudo et l’e-mail du titulaire", () => {
    expect(parseAccountIdentity({ user: account }, "moi")).toEqual({ username: "alice", email: "Alice@example.test" });
    expect(parseAccountIdentity({ user: { ...account, email: null } }, "moi")).toEqual({ username: "alice", email: null });
    expect(parseAccountIdentity({ user: { ...account, email: "mal\ninvalide" } }, "moi")).toEqual({ username: "alice", email: null });
  });
  it("n’affiche aucun identifiant sans compte correspondant et accessible", () => {
    expect(parseAccountIdentity({ user: account }, "autre")).toBeNull();
    expect(parseAccountIdentity({ user: account, banned: true }, "moi")).toBeNull();
    expect(parseAccountIdentity({ onboardingRequired: true, user: account }, "moi")).toBeNull();
    expect(parseAccountIdentity({ user: null }, "moi")).toBeNull();
  });
});
