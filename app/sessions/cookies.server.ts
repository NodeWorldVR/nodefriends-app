import { createCookie } from "react-router";

const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

export const nodeFriendsSessionCookie = createCookie("__Host-nodefriends_session", cookieOptions);
export const nodeFriendsOidcCookie = createCookie("__Host-nodefriends_oidc", cookieOptions);

export async function readOpaqueCookie(cookie: typeof nodeFriendsSessionCookie, header: string | null) {
  const value: unknown = await cookie.parse(header);
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null;
}

export function clearOpaqueCookie(cookie: typeof nodeFriendsSessionCookie) {
  return cookie.serialize("", { maxAge: 0 });
}
