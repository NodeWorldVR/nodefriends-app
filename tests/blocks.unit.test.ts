import { describe, expect, it, vi } from "vitest";
import { blockCancelPath, blockHref, parseBlockRows } from "../app/privacy/blocks";
import { nodeWorldBlocks } from "../app/privacy/nodeworld-blocks.server";

const uuid = "11111111-1111-4111-8111-111111111111";
const account = { user: { id: uuid, username: "test", profileImageUrl: null } };
const origin = new URL("https://nodeworld.example/");

describe("Blocage NodeWorld partagé", () => {
  it("valide la liste et ne copie pas les attributs inutiles", () => {
    expect(parseBlockRows({ blocks: [account] })).toEqual([{ id: uuid, username: "test" }]);
    expect(parseBlockRows({ blocks: [{ user: { id: "../../../", username: "hidden" } }] })).toBeNull();
    expect(parseBlockRows({ list: [] })).toBeNull();
  });
  it("garde un retour interne, sans charger de destination arbitraire", () => {
    expect(blockCancelPath("https://example.test/")).toBe("/parametres/confidentialite");
    expect(blockCancelPath("/messages?avec=" + uuid + "&ailleurs=1")).toBe("/messages?avec=" + uuid);
    expect(blockCancelPath("/publications/%2Ftest")).toBe("/parametres/confidentialite");
    expect(blockHref(uuid, "/amis")).toBe("/confidentialite/bloquer?membre=" + uuid + "&retour=%2Famis");
  });
  it("réutilise l’API officielle, vérifie la confirmation et garde le jeton dans un en-tête", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ blocks: [account] }))
      .mockResolvedValueOnce(Response.json({ block: account }, { status: 201 }))
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ success: false }));
    const service = nodeWorldBlocks(origin, "local-only", fetcher);
    await expect(service.list()).resolves.toEqual([{ id: uuid, username: "test" }]);
    await service.block(uuid);
    await service.unblock(uuid);
    expect(fetcher.mock.calls.map(([url, init]) => [String(url), init?.method])).toEqual([
      ["https://nodeworld.example/blocks", "GET"],
      ["https://nodeworld.example/blocks", "POST"],
      ["https://nodeworld.example/blocks/" + uuid, "DELETE"],
    ]);
    expect(fetcher.mock.calls[1][1]?.body).toBe(JSON.stringify({ userId: uuid }));
    expect(new Headers(fetcher.mock.calls[1][1]?.headers).get("Authorization")).toBe("Bearer local-only");
    await expect(service.unblock(uuid)).rejects.toMatchObject({ status: 502 });
    await expect(service.block("https://example.test")).rejects.toMatchObject({ status: 400 });
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
});
