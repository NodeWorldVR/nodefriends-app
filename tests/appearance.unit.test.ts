import { describe, expect, it } from "vitest";
import { appearanceInput, defaultAppearance, normalizeAppearance } from "../app/appearance/preferences";

function fields(entries: [string, string][] = []) {
  const form = new FormData();
  for (const [key, value] of entries) form.append(key, value);
  return form;
}
const settings: [string, string][] = [["intent", "save"], ["theme", "light"], ["text", "larger"], ["density", "compact"]];
describe("T-14 · préférences synchronisées", () => {
  it("réinitialise uniquement le bloc d’apparence et sécurise les valeurs par défaut", () => {
    expect(appearanceInput(fields([["intent", "reset"]]))).toEqual(defaultAppearance);
    expect(normalizeAppearance(null)).toEqual(defaultAppearance);
    expect(normalizeAppearance({ appearanceTheme: "invalid", appearanceText: "unknown", appearanceReduceMotion: "false" })).toEqual(defaultAppearance);
  });
  it("accepte les valeurs autorisées et distingue le réglage de mouvement", () => {
    expect(appearanceInput(fields([...settings, ["motion", "reduce"]]))).toEqual({
      appearanceTheme: "light", appearanceText: "larger", appearanceDensity: "compact", appearanceReduceMotion: true,
    });
    expect(appearanceInput(fields(settings))?.appearanceReduceMotion).toBe(false);
  });
  it("refuse les valeurs inconnues, options dupliquées et actions incomplètes", () => {
    expect(appearanceInput(fields(settings.slice(0, -1)))).toBeNull();
    expect(appearanceInput(fields([...settings, ["theme", "dark"]]))).toBeNull();
    expect(appearanceInput(fields([...settings, ["motion", "off"]]))).toBeNull();
    expect(appearanceInput(fields([["intent", "bad"]]))).toBeNull();
  });
});
