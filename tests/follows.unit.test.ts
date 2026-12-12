import { expect, test } from "vitest";
import { parseFollowAction, sharedBlockUpdate } from "../app/follows/follows";

test("accepte seulement les actions d’abonnement et identifiants attendus", () => {
  const values = new FormData();
  values.set("intent", "accept");
  values.set("id", "7DA91961-231E-4E56-852D-C02488D03040");
  expect(parseFollowAction(values)).toEqual({ operation: "accept", id: "7da91961-231e-4e56-852d-c02488d03040" });
  values.set("intent", "send");
  expect(parseFollowAction(values)).toBeNull();
  values.set("intent", "remove");
  values.set("id", "/amis");
  expect(parseFollowAction(values)).toBeNull();
});

test("ne déclenche la resynchronisation que sur le signal NodeWorld attendu", () => {
  expect(sharedBlockUpdate('{"type":"blocks.updated"}')).toBe(true);
  expect(sharedBlockUpdate('{"type":"friends.updated"}')).toBe(false);
  expect(sharedBlockUpdate('{"type":')).toBe(false);
});
