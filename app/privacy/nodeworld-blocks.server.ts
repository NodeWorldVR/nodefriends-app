import { readNodeWorldApiUrl } from "../sessions/beta-access.server";
import { publicationId as uuid } from "../publications/audience";
import { parseBlockRows } from "./blocks";

export class BlocksUnavailable extends Error {
  constructor(public readonly status: number) { super("NodeWorld n’a pas confirmé le blocage."); }
}

export function nodeWorldBlocks(api: URL, identityToken: string, fetcher: typeof fetch = fetch) {
  const base = readNodeWorldApiUrl(api.href);
  if (!base || !identityToken) throw new BlocksUnavailable(503);

  async function send(path: string, method: "GET" | "POST" | "DELETE", userId?: string) {
    let response: Response;
    try {
      response = await fetcher(new URL(path, base!), {
        method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5_000),
        headers: {
          Accept: "application/json", Authorization: `Bearer ${identityToken}`,
          ...(userId ? { "Content-Type": "application/json" } : {}),
        },
        ...(userId ? { body: JSON.stringify({ userId }) } : {}),
      });
    } catch { throw new BlocksUnavailable(503); }
    if (!response.ok) throw new BlocksUnavailable(response.status);
    return response.json().catch(() => { throw new BlocksUnavailable(502); });
  }

  return {
    async list() {
      const blocks = parseBlockRows(await send("blocks", "GET"));
      if (!blocks) throw new BlocksUnavailable(502);
      return blocks;
    },
    async block(target: string) {
      if (!uuid.test(target)) throw new BlocksUnavailable(400);
      const { block } = await send("blocks", "POST", target) ?? {};
      if (!parseBlockRows({ blocks: [block] })?.some(user => user.id === target.toLowerCase())) throw new BlocksUnavailable(502);
    },
    async unblock(target: string) {
      if (!uuid.test(target)) throw new BlocksUnavailable(400);
      const { success } = await send("blocks/" + target, "DELETE") ?? {};
      if (success !== true) throw new BlocksUnavailable(502);
    },
  };
}
