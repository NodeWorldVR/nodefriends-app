import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { ArchiveFile } from "../app/exports/zip.server";
import { exportBody, messengerExportSource } from "../app/exports/source-messenger.server";

const account = new URL("https://nodeworld.example/");
const id = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const createdAt = "2026-12-09T15:22:30.000Z";
const row = { id, conversationId: other, direction: "sent", text: "Bonjour", contact: "Autre", createdAt, hasImage: false };

describe("Archive du compte", () => {
  it("ouvre un ZIP64 conforme, conserve les octets et retire une entrée partiellement écrite", async () => {
    const dir = await mkdtemp(join(tmpdir(), "nf-zip-test-"));
    const path = join(dir, "archive.zip");
    try {
      const zip = await ArchiveFile.create(path);
      try {
        await zip.add("nodefriends.json", Buffer.from('{"version":1}'));
        const mark = zip.checkpoint();
        async function* bad() { yield Buffer.from("à retirer"); throw new Error("interrompu"); }
        await expect(zip.add("messenger/photos/ancien.jpg", bad())).rejects.toThrow("interrompu");
        await zip.rollback(mark);
        const original = Buffer.from([255, 0, 4, 0, 13]);
        await zip.add("medias/original.jpg", original, undefined, original.length);
        await expect(zip.add("../secret", Buffer.from("no"))).rejects.toThrow("ZIP invalide");
        await zip.finish();
      } finally { await zip.close(); }
      const result = JSON.parse(execFileSync("python3", ["-c", `
import json,sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
 assert z.testzip() is None
 print(json.dumps({n:z.read(n).hex() for n in z.namelist()}))
`, path], { encoding: "utf8" }));
      expect(result).toEqual({ "nodefriends.json": Buffer.from('{"version":1}').toString("hex"), "medias/original.jpg": "ff0004000d" });
    } finally { await rm(dir, { recursive: true, force: true }); }
  });

  it("distingue un historique vide d’un refus et d’une pagination interrompue", async () => {
    const signal = new AbortController().signal;
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ messages: [], before: null }))
      .mockResolvedValueOnce(Response.json({ error: "Waitlist" }, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ messages: [row], before: createdAt + "~" + id }))
      .mockResolvedValueOnce(new Response("", { status: 503 }));
    const source = messengerExportSource(account, async () => "fake-token", signal, fetcher);
    await expect(source.pages().next()).resolves.toEqual({ done: false, value: [] });
    await expect(source.pages().next()).rejects.toMatchObject({ reason: "waitlist" });
    const pages = source.pages();
    await expect(pages.next()).resolves.toEqual({ done: false, value: [row] });
    await expect(pages.next()).rejects.toMatchObject({ reason: "unavailable" });
    expect(fetcher.mock.calls.every(([url]) => new URL(String(url)).pathname === "/chat/account-export")).toBe(true);
    expect(fetcher.mock.calls[3][1]?.redirect).toBe("error");
  });

  it("annule une lecture de photo bloquée sans attendre d’autres octets", async () => {
    const controller = new AbortController();
    const cancelled = vi.fn();
    const stream = new ReadableStream<Uint8Array>({ cancel: cancelled });
    const pending = exportBody(stream, controller.signal).next();
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(cancelled).toHaveBeenCalledOnce();
  });
});

describe("Stockage privé du ZIP", () => {
  it("annule les parties déjà envoyées si une partie suivante échoue", async () => {
    const { uploadLargeExport } = await import("../app/exports/storage.server");
    const { truncate, writeFile } = await import("node:fs/promises");
    const dir = await mkdtemp(join(tmpdir(), "nf-export-s3-test-"));
    const path = join(dir, "parties");
    await writeFile(path, "ab");
    await truncate(path, 8 * 1024 * 1024 + 30);
    const calls: string[] = [];
    const size = 8 * 1024 * 1024 + 30;
    try {
      const client = { send: vi.fn(async command => {
        const name = command.constructor.name;
        calls.push(name);
        if (name === "CreateMultipartUploadCommand") return { UploadId: "local" };
        if (name === "UploadPartCommand") {
          if (command.input.PartNumber === 2) throw new Error("Deuxième partie indisponible.");
          expect(command.input.ContentLength).toBe(8 * 1024 * 1024);
          for await (const _chunk of command.input.Body) { /* consomme la partie de test */ }
          return { ETag: "local-first" };
        }
        return {};
      }) };
      await expect(uploadLargeExport(client as never, "bucket", "archive", path, size, new AbortController().signal))
        .rejects.toThrow("Deuxième partie indisponible.");
      expect(calls).toEqual(["CreateMultipartUploadCommand", "UploadPartCommand", "UploadPartCommand", "AbortMultipartUploadCommand"]);
    } finally { await rm(dir, { recursive: true, force: true }); }
  });

  it("retire les versions du ZIP expiré sans supprimer un autre objet", async () => {
    const { purgeExportObject } = await import("../app/exports/storage.server");
    const send = vi.fn().mockResolvedValueOnce({ DeleteMarker: true }).mockResolvedValueOnce({
      Versions: [{ Key: "archive", VersionId: "v1" }, { Key: "archive-extra", VersionId: "autre" }],
      DeleteMarkers: [{ Key: "archive", VersionId: "marqueur" }],
    }).mockResolvedValue({});
    await purgeExportObject({ send } as never, "bucket", "archive");
    expect(send.mock.calls.map(([c]) => c.input)).toEqual([
      { Bucket: "bucket", Key: "archive" },
      { Bucket: "bucket", Prefix: "archive", KeyMarker: undefined, VersionIdMarker: undefined },
      { Bucket: "bucket", Key: "archive", VersionId: "v1" },
      { Bucket: "bucket", Key: "archive", VersionId: "marqueur" },
    ]);
  });
});
