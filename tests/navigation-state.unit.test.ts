import { expect, it } from "vitest";
import { settingsNavigationCurrent } from "../app/member/navigation-state";

it.each([
  ["/parametres/compte", "page"],
  ["/parametres/compte/", "page"],
  ["/parametres/confidentialite", "location"],
  ["/parametres/compte/export/test", "location"],
  ["/parametres", "location"],
  ["/parametres-bis", undefined],
  ["/fil", undefined],
] as const)("T-02.02 · repère Paramètres sur %s", (path, expected) => {
  expect(settingsNavigationCurrent(path)).toBe(expected);
});
