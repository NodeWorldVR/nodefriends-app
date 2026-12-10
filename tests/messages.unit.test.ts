import { describe, expect, it } from "vitest";
import { composerState, confirmedMessage, messageText, messengerRefreshSignal, parseHistory, parseInbox } from "../app/messages/messenger";

const actor = "91c9195a-2de4-4072-b83c-fc44b7d6a5a8";
const peer = "92c9195a-2de4-4072-b83c-fc44b7d6a5a8";
const stranger = "93c9195a-2de4-4072-b83c-fc44b7d6a5a8";
const thread = { id: "94c9195a-2de4-4072-b83c-fc44b7d6a5a8", status: "PENDING" as const, requesterId: actor, participantIds: [actor, peer] };
const message = { id: "95c9195a-2de4-4072-b83c-fc44b7d6a5a8", sender: { id: actor, username: "Alice" }, body: "Bonjour", createdAt: "2026-12-09T15:00:00Z" };

describe("Messagerie Messenger", () => {
  it("distingue demande, attente, échange entre amis et historique bloqué", () => {
    expect(composerState(null, "friend", actor)).toBe("direct");
    expect(composerState(null, "other", actor)).toBe("request");
    expect(composerState(thread, "other", actor)).toBe("waiting");
    expect(composerState(thread, "other", peer)).toBe("incoming");
    expect(composerState({ ...thread, status: "ACCEPTED" }, "other", actor)).toBe("direct");
    expect(composerState({ ...thread, status: "ACCEPTED" }, "blocked", actor)).toBe("readonly");
  });

  it("ne confirme qu’un message de l’expéditeur appartenant au fil attendu", () => {
    expect(confirmedMessage({ thread, message }, actor, peer)).toEqual(message);
    expect(confirmedMessage({ thread, message }, actor, stranger)).toBeNull();
    expect(confirmedMessage({ thread }, actor, peer)).toBeNull();
    expect(parseHistory({ thread, messages: [message], hasMore: false }, actor, peer)?.messages).toEqual([message]);
    expect(parseHistory({ thread, messages: [message], hasMore: false }, stranger, peer)).toBeNull();
    expect(parseHistory({ thread: null, messages: [message], hasMore: false }, actor, peer)).toBeNull();
  });

  it("n’ajoute à la liste que les heures réellement fournies par Messenger", () => {
    const row = { ...thread, user: { id: peer, username: "Bob" } };
    const accepted = parseInbox({ conversations: [{ ...row, lastMessage: message }] }, { requests: [] }, actor)?.conversations[0];
    const missing = parseInbox({ conversations: [{ ...row, lastMessage: { ...message, createdAt: "inconnue" } }] }, { requests: [] }, actor)?.conversations[0];
    expect(accepted?.lastMessageAt).toBe(message.createdAt);
    expect(missing).not.toHaveProperty("lastMessageAt");
    expect(missing?.preview).toBe(message.body);
  });

  it("valide les textes et ne relaie que les signaux utiles aux conversations", () => {
    expect(messageText("  Bonjour  ")).toBe("Bonjour");
    expect(messageText(" ")).toBeNull();
    expect(messageText("a".repeat(2001))).toBeNull();
    expect(messengerRefreshSignal('{"type":"dm.message","message":{"body":"privé"}}')).toBe(true);
    expect(messengerRefreshSignal('{"type":"presence.update"}')).toBe(false);
    expect(messengerRefreshSignal("[")).toBe(false);
    expect(parseInbox({}, { requests: [] }, actor)).toBeNull();
  });
});
