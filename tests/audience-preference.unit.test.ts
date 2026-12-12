import { describe, expect, it } from "vitest";
import { defaultAudienceInput } from "../app/publications/audience-preference";

describe("audience par défaut", () => {
  it.each(["FRIENDS", "PUBLIC"])("accepte la valeur exacte %s", value => {
    const form = new FormData();
    form.set("defaultAudience", value);
    expect(defaultAudienceInput(form)).toBe(value);
  });

  it("refuse l’absence, une valeur inconnue et les valeurs multiples", () => {
    const form = new FormData();
    expect(defaultAudienceInput(form)).toBeNull();
    form.set("defaultAudience", "GROUP");
    expect(defaultAudienceInput(form)).toBeNull();
    form.set("defaultAudience", "FRIENDS");
    form.append("defaultAudience", "PUBLIC");
    expect(defaultAudienceInput(form)).toBeNull();
  });
});
