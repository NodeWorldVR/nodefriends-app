export const demoAccounts = Object.freeze([
  Object.freeze({ id: "14a6dd50-6207-4755-843b-46d2080ed030", username: "alice", label: "Alice", admin: true }),
  Object.freeze({ id: "62436b47-be49-480a-b26f-065e06671ddc", username: "bob", label: "Bob", admin: false }),
  Object.freeze({ id: "80a4a266-e6f6-47c9-bee7-9c409d93f947", username: "lina", label: "Lina", admin: false }),
]);

export function demoDatabase(raw) {
  let url;
  try { url = new URL(raw); } catch { /* Do not echo a potential credential. */ }
  if (!url || url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" ||
      !/^\/nodefriends_demo(?:_[a-z0-9_]+)?$/.test(url.pathname) || url.search || url.hash) {
    throw new Error("NODEFRIENDS_DEMO_DATABASE_URL doit désigner un PostgreSQL local 127.0.0.1, base nodefriends_demo ou nodefriends_demo_*, sans options.");
  }
  return url.href;
}
