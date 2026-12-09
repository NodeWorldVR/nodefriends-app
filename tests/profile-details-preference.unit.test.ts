import { describe, expect, it } from "vitest";
import { profileDetailsInput } from "../app/profiles/details-preference";

describe("T-12.01 · visibilité des détails du profil", () => {
  it.each([["friends", false], ["private", true]] as const)("valide la valeur explicite %s", (option, hidden) => {
    const form = new FormData();
    form.set("profileDetails", option);
    expect(profileDetailsInput(form)).toBe(hidden);
  });

  it("n’élargit pas une préférence absente, invalide ou ambiguë", () => {
    const form = new FormData();
    expect(profileDetailsInput(form)).toBeNull();
    form.set("profileDetails", "PUBLIC");
    expect(profileDetailsInput(form)).toBeNull();
    form.set("profileDetails", "private");
    form.append("profileDetails", "friends");
    expect(profileDetailsInput(form)).toBeNull();
  });
});
