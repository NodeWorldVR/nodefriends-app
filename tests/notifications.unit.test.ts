import { describe, expect, it } from "vitest";
import { isCategory, parseLiveAlert } from "../app/notifications/events";

const member = "11111111-1111-4111-8111-111111111111";
const peer = "22222222-2222-4222-8222-222222222222";
const thread = "33333333-3333-4333-8333-333333333333";
const eventId = "44444444-4444-4444-8444-444444444444";
const live = { type: "dm.message", thread: { id: thread, participantIds: [member, peer] },
  message: { id: eventId, sender: { id: peer, username: "privé" }, body: "extrait privé" } };

describe("Notifications internes", () => {
  it("retient uniquement les références d’un message entrant", () => {
    expect(parseLiveAlert(JSON.stringify(live), member)).toEqual({ kind: "messenger_message", eventId, targetId: thread, actorId: peer });
    expect(parseLiveAlert(JSON.stringify(live), peer)).toBeNull();
    expect(parseLiveAlert(JSON.stringify(live), thread)).toBeNull();
    expect(parseLiveAlert(JSON.stringify({ ...live, type: "dm.message.updated" }), member)).toBeNull();
    expect(parseLiveAlert(JSON.stringify({ ...live, thread: { id: thread, participantIds: [peer, member, eventId] } }), member)).toBeNull();
    expect(parseLiveAlert("not JSON", member)).toBeNull();
  });
  it("ne copie ni invitation au jeu, ni texte ou lien arbitraire", () => {
    const notification = { id: eventId, type: "APP_ALERT", entityType: "friend_request", entityId: thread,
      href: "/friends", title: "Friend request accepted", body: "privé", actor: { id: peer } };
    expect(parseLiveAlert(JSON.stringify({ type: "notification.new", notification }), member))
      .toEqual({ kind: "friend_accepted", eventId, targetId: thread, actorId: peer });
    expect(parseLiveAlert(JSON.stringify({ type: "notification.new", notification: { ...notification, type: "INSTANCE_INVITE" } }), member)).toBeNull();
    expect(parseLiveAlert(JSON.stringify({ type: "notification.new", notification: { ...notification, href: "https://example.test" } }), member)).toBeNull();
    expect(isCategory("messenger")).toBe(true);
    expect(isCategory("__proto__")).toBe(false);
  });
});
