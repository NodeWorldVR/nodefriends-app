import { describe, expect, it } from "vitest";
import { readOpaqueCookie, clearOpaqueCookie, nodeFriendsSessionCookie, nodeFriendsOidcCookie } from "../app/sessions/cookies.server";

describe("T-16.02 · cookies de session NodeFriends", () => {
  const opaque = "a".repeat(43);

  it("utilise un cookie hôte uniquement, sécurisé et sans identité compte", async () => {
    const header = await nodeFriendsSessionCookie.serialize(opaque);
    expect(header).toMatch(/^__Host-nodefriends_session=/);
    expect(header).toMatch(/; Path=\//);
    expect(header).toContain("; HttpOnly");
    expect(header).toContain("; Secure");
    expect(header).toContain("; SameSite=Lax");
    expect(header).not.toContain("Domain=");
    expect(await readOpaqueCookie(nodeFriendsSessionCookie, header.split(";")[0])).toBe(opaque);
  });

  it("ne confond pas transaction OIDC et session", async () => {
    const header = await nodeFriendsOidcCookie.serialize(opaque);
    expect(await readOpaqueCookie(nodeFriendsSessionCookie, header.split(";")[0])).toBeNull();
  });

  it("refuse les identifiants absents ou mal formés", async () => {
    const header = await nodeFriendsSessionCookie.serialize("non valide");
    expect(await readOpaqueCookie(nodeFriendsSessionCookie, header.split(";")[0])).toBeNull();
    expect(await readOpaqueCookie(nodeFriendsSessionCookie, null)).toBeNull();
  });

  it("expire uniquement le cookie NodeFriends", async () => {
    const header = await clearOpaqueCookie(nodeFriendsSessionCookie);
    expect(header).toMatch(/^__Host-nodefriends_session=/);
    expect(header).toContain("; Max-Age=0");
  });
});
