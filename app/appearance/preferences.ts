export const appearancePath = "/parametres/apparence";

export const themeLabels = { light: "Clair", dark: "Sombre", system: "Système" } as const;
export const textLabels = { standard: "Standard", large: "Grande (125 %)", larger: "Très grande (150 %)" } as const;
export const densityLabels = { comfortable: "Confortable", compact: "Compacte" } as const;
export type Appearance = {
  appearanceTheme: keyof typeof themeLabels;
  appearanceText: keyof typeof textLabels;
  appearanceDensity: keyof typeof densityLabels;
  appearanceReduceMotion: boolean;
};
export const defaultAppearance: Readonly<Appearance> = {
  appearanceTheme: "dark",
  appearanceText: "standard",
  appearanceDensity: "comfortable",
  appearanceReduceMotion: false,
};
function known<T extends Record<string, string>>(choices: T, value: unknown): value is Extract<keyof T, string> {
  return typeof value === "string" && Object.hasOwn(choices, value);
}
export function normalizeAppearance(row: { [K in keyof Appearance]?: unknown } | null): Appearance {
  return {
    appearanceTheme: known(themeLabels, row?.appearanceTheme) ? row.appearanceTheme : defaultAppearance.appearanceTheme,
    appearanceText: known(textLabels, row?.appearanceText) ? row.appearanceText : defaultAppearance.appearanceText,
    appearanceDensity: known(densityLabels, row?.appearanceDensity) ? row.appearanceDensity : defaultAppearance.appearanceDensity,
    appearanceReduceMotion: row?.appearanceReduceMotion === true,
  };
}
export function appearanceInput(form: FormData): Appearance | null {
  const values = (name: string) => form.getAll(name);
  if (values("intent").length !== 1) return null;
  if (form.get("intent") === "reset") return { ...defaultAppearance };
  if (form.get("intent") !== "save" || ["theme", "text", "density"].some(name => values(name).length !== 1) ||
      values("motion").length > 1) return null;
  const theme = form.get("theme"), text = form.get("text"), density = form.get("density"), motion = form.get("motion");
  if (!known(themeLabels, theme) || !known(textLabels, text) || !known(densityLabels, density) ||
      (motion !== null && motion !== "reduce")) return null;
  return { appearanceTheme: theme, appearanceText: text, appearanceDensity: density, appearanceReduceMotion: motion === "reduce" };
}
