import { describe, expect, it } from "vitest";
import { canLikeComment, canReplyToComment, parseCommentLike, canWriteComment, parseCommentBody, parseCommentPolicy } from "../app/publications/comments";

describe("Droits d’envoi des commentaires", () => {
  it("ferme tous les envois par défaut, même pour l’auteur", () => {
    for (const actor of ["author", "friend", "other", "guest", "blocked", "unverified"] as const) {
      expect(canWriteComment("CLOSED", "PUBLIC", actor)).toBe(false);
    }
  });

  it("distingue la règle d’envoi de l’audience du post", () => {
    expect(canWriteComment("FRIENDS", "PUBLIC", "friend")).toBe(true);
    expect(canWriteComment("FRIENDS", "PUBLIC", "other")).toBe(false);
    expect(canWriteComment("MEMBERS", "PUBLIC", "other")).toBe(true);
    expect(canWriteComment("MEMBERS", "FRIENDS", "other")).toBe(false);
    for (const actor of ["guest", "blocked", "unverified"] as const) {
      expect(canWriteComment("MEMBERS", "PUBLIC", actor)).toBe(false);
    }
  });

  it("exige une adhésion en cours pour commenter dans un groupe", () => {
    expect(canWriteComment("MEMBERS", "FRIENDS", "other", true)).toBe(true);
    expect(canWriteComment("MEMBERS", "FRIENDS", "other", false)).toBe(false);
    expect(canWriteComment("FRIENDS", "FRIENDS", "other", true)).toBe(false);
    expect(canWriteComment("FRIENDS", "FRIENDS", "friend", true)).toBe(true);
    expect(canWriteComment("CLOSED", "FRIENDS", "friend", true)).toBe(false);
    expect(canWriteComment("MEMBERS", "FRIENDS", "blocked", true)).toBe(false);
  });

  it("valide les trois choix et refuse les commentaires vides", () => {
    for (const choice of ["CLOSED", "FRIENDS", "MEMBERS"]) expect(parseCommentPolicy(choice)).toBe(choice);
    expect(parseCommentPolicy("PUBLIC")).toBeUndefined();
    expect(parseCommentBody(" \n ")).toBeNull();
    expect(parseCommentBody("  Texte\nmultiligne  ")).toBe("Texte\nmultiligne");
    expect(parseCommentBody("a\u0000")).toBeNull();
  });
});

describe("Structure des réponses", () => {
  it("autorise seulement une réponse à un commentaire d’origine non retiré", () => {
    expect(canReplyToComment({ parentId: null, deletedAt: null })).toBe(true);
    expect(canReplyToComment({ parentId: "racine", deletedAt: null })).toBe(false);
    expect(canReplyToComment({ parentId: null, deletedAt: new Date() })).toBe(false);
  });
});

describe("J’aime sur un commentaire", () => {
  it("autorise seulement un lecteur connecté d’un commentaire encore visible", () => {
    expect(canLikeComment("PUBLIC", "other", false)).toBe(true);
    expect(canLikeComment("FRIENDS", "friend", false)).toBe(true);
    expect(canLikeComment("FRIENDS", "other", false)).toBe(false);
    expect(canLikeComment("PUBLIC", "guest", false)).toBe(false);
    expect(canLikeComment("PUBLIC", "blocked", false)).toBe(false);
    expect(canLikeComment("PUBLIC", "friend", true)).toBe(false);
  });

  it("distingue deux intentions idempotentes, sans accepter la palette des posts", () => {
    expect(parseCommentLike("like")).toBe(true);
    expect(parseCommentLike("unlike")).toBe(false);
    expect(parseCommentLike("LOVE")).toBeUndefined();
  });
});
