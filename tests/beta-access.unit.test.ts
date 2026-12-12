import { describe, expect, it, vi } from "vitest";
import { issueInvitedSession, readNodeWorldApiUrl, resolveNodeWorldProfile } from "../app/sessions/beta-access.server";

const userId = "88db2f01-711c-4cfd-a5a2-aed08c9b8d01";
const apiBase = new URL("https://nodeworld.example/api");
const expiresAt = new Date(Date.now() + 60_000);

describe("T-16.02 · admission par ID NodeWorld", () => {
  it("réutilise GET profiles/me et ne conserve que l'identifiant", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      onboardingRequired: false, waitlisted: true, channels: [],
      user: { id: userId, username: "fixture", email: "fixture@example.test" },
    }));
    expect(await resolveNodeWorldProfile(apiBase, "jeton-de-test", fetcher)).toEqual({ kind: "resolved", userId });
    const [url, options] = fetcher.mock.calls[0];
    expect(String(url)).toBe("https://nodeworld.example/api/profiles/me");
    expect(options).toMatchObject({
      method: "GET", redirect: "error", cache: "no-store",
      headers: { Authorization: "Bearer jeton-de-test" },
    });
  });

  it("n'invente aucun hôte et refuse l'envoi vers HTTP", async () => {
    expect(readNodeWorldApiUrl("")).toBeNull();
    expect(() => readNodeWorldApiUrl("http://nodeworld.example")).toThrow(/HTTPS/);
    const fetcher = vi.fn<typeof fetch>();
    await expect(resolveNodeWorldProfile(new URL("http://nodeworld.example"), "fixture", fetcher)).rejects.toThrow(/HTTPS/);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("distingue un refus de l'API d'une identité résolue", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 }));
    expect(await resolveNodeWorldProfile(apiBase, "fixture", fetcher)).toEqual({ kind: "api-denied" });
  });

  it("refuse de traiter un document incomplet comme un compte NodeWorld", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      onboardingRequired: false, user: { id: "invalide" },
    }));
    await expect(resolveNodeWorldProfile(apiBase, "fixture", fetcher)).rejects.toThrow(/profil NodeWorld invalide/);
  });

  it("ne crée une session que si l'ID vérifié est sur la liste", async () => {
    const invitations = { isInvited: vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true) };
    const sessions = { issueSession: vi.fn().mockResolvedValue("opaque") };
    const profile = { kind: "resolved", userId } as const;

    expect(await issueInvitedSession(profile, invitations, sessions, expiresAt)).toEqual({ kind: "not-invited" });
    expect(sessions.issueSession).not.toHaveBeenCalled();
    expect(await issueInvitedSession(profile, invitations, sessions, expiresAt)).toEqual({ kind: "admitted", token: "opaque" });
    expect(sessions.issueSession).toHaveBeenCalledOnce();
    expect(sessions.issueSession).toHaveBeenCalledWith(userId, expiresAt);
  });

  it("ne consulte pas la liste ni ne crée de session si l'API ne permet pas de résoudre le compte", async () => {
    const invitations = { isInvited: vi.fn() };
    const sessions = { issueSession: vi.fn() };
    for (const kind of ["onboarding-required", "account-suspended", "api-denied"] as const) {
      expect(await issueInvitedSession({ kind }, invitations, sessions, expiresAt)).toEqual({ kind });
    }
    expect(invitations.isInvited).not.toHaveBeenCalled();
    expect(sessions.issueSession).not.toHaveBeenCalled();
  });
});
