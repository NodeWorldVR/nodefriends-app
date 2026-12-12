import { describe, expect, it } from "vitest";
import { profileSectionHref, profileSections, resolveProfileSection } from "../app/profiles/tabs";

describe("T-10.02 · Rubriques du profil", () => {
  it("distingue les trois sections et revient aux publications pour une rubrique inconnue", () => {
    expect(profileSections.map(tab => tab.label)).toEqual(["Publications", "Médias", "À propos"]);
    expect(resolveProfileSection("medias")).toBe("medias");
    expect(resolveProfileSection("a-propos")).toBe("a-propos");
    expect(resolveProfileSection("bibliotheque")).toBe("publications");
  });
  it("réserve la pagination aux contenus et ne mélange pas les onglets", () => {
    expect(profileSectionHref("publications")).toBe("/profil");
    expect(profileSectionHref("medias", "page&onglet=a-propos")).toBe("/profil?onglet=medias&avant=page%26onglet%3Da-propos");
    expect(profileSectionHref("a-propos", "autre")).toBe("/profil?onglet=a-propos");
  });
});
