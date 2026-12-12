import { open, type FileHandle } from "node:fs/promises";
import { crc32 } from "node:zlib";

// ZIP64 STORE, disque unique : PKWARE APPNOTE §4.3 / §4.5.3.
// Le fichier local permet de compléter les en-têtes sans recompression ni descripteur.
type Entry = { path: string; name: Buffer; size: number; offset: number; crc: number };
const u32max = 0xffffffff;
const u16max = 0xffff;
const utf8 = 0x0800;
const date = 0x21; // 1980-01-01 : ne divulgue pas de dates de système de fichiers.
function safeName(name: string) {
  return /^[a-z0-9_.\/-]+$/i.test(name)
    && name.length <= 160 && name.split("/").every(p => p !== "." && p !== ".." && Boolean(p));
}
function zip64Extra(values: number[]) {
  const b = Buffer.alloc(4 + values.length * 8);
  b.writeUInt16LE(1); b.writeUInt16LE(values.length * 8, 2);
  values.forEach((value, i) => b.writeBigUInt64LE(BigInt(value), 4 + i * 8));
  return b;
}

export class ArchiveFile {
  private cursor = 0;
  private entries: Entry[] = [];
  private names = new Set<string>();
  private finished = false;
  private constructor(private file: FileHandle) {}
  static async create(path: string) { return new ArchiveFile(await open(path, "wx+", 0o600)); }
  private async write(buffer: Uint8Array, offset?: number) {
    const start = offset ?? this.cursor;
    if (!Number.isSafeInteger(start + buffer.byteLength)) throw new Error("Archive trop grande.");
    let written = 0;
    while (written < buffer.byteLength) {
      const result = await this.file.write(buffer, written, buffer.byteLength - written, start + written);
      if (!result.bytesWritten) throw new Error("Écriture incomplète.");
      written += result.bytesWritten;
    }
    if (offset === undefined) this.cursor += written;
  }
  checkpoint() { return { size: this.cursor, count: this.entries.length }; }
  async rollback(mark: { size: number; count: number }) {
    if (this.finished || mark.size > this.cursor || mark.count > this.entries.length) throw new Error("Position ZIP incorrecte.");
    await this.file.truncate(mark.size);
    for (const entry of this.entries.splice(mark.count)) this.names.delete(entry.path);
    this.cursor = mark.size;
  }
  async add(path: string, content: Uint8Array | AsyncIterable<Uint8Array>, signal?: AbortSignal, expected?: number) {
    if (this.finished || !safeName(path) || this.names.has(path)) throw new Error("Entrée ZIP invalide.");
    const offset = this.cursor;
    const name = Buffer.from(path);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(45, 4); header.writeUInt16LE(utf8, 6); header.writeUInt16LE(date, 12);
    header.writeUInt32LE(u32max, 18); header.writeUInt32LE(u32max, 22);
    header.writeUInt16LE(name.length, 26); header.writeUInt16LE(20, 28);
    await this.write(header); await this.write(name); await this.write(zip64Extra([0, 0]));
    let crc = 0, size = 0;
    const chunks = content instanceof Uint8Array ? [content] : content;
    for await (const chunk of chunks) {
      signal?.throwIfAborted();
      size += chunk.byteLength;
      if (expected !== undefined && size > expected) throw new Error("Fichier tronqué ou de taille inattendue.");
      crc = crc32(chunk, crc);
      await this.write(chunk);
    }
    signal?.throwIfAborted();
    if (expected !== undefined && size !== expected) throw new Error("Fichier tronqué ou de taille inattendue.");
    const checksum = Buffer.alloc(4);
    checksum.writeUInt32LE(crc);
    await this.write(checksum, offset + 14);
    await this.write(zip64Extra([size, size]), offset + 30 + name.length);
    this.entries.push({ path, name, size, offset, crc });
    this.names.add(path);
  }
  async finish() {
    if (this.finished) throw new Error("Archive déjà finalisée.");
    const start = this.cursor;
    for (const entry of this.entries) {
      const h = Buffer.alloc(46);
      h.writeUInt32LE(0x02014b50);
      h.writeUInt16LE(45, 4); h.writeUInt16LE(45, 6); h.writeUInt16LE(utf8, 8); h.writeUInt16LE(date, 14);
      h.writeUInt32LE(entry.crc, 16); h.writeUInt32LE(u32max, 20); h.writeUInt32LE(u32max, 24);
      h.writeUInt16LE(entry.name.length, 28); h.writeUInt16LE(28, 30); h.writeUInt32LE(u32max, 42);
      await this.write(h); await this.write(entry.name); await this.write(zip64Extra([entry.size, entry.size, entry.offset]));
    }
    const length = this.cursor - start;
    const end = Buffer.alloc(56);
    end.writeUInt32LE(0x06064b50); end.writeBigUInt64LE(44n, 4);
    end.writeUInt16LE(45, 12); end.writeUInt16LE(45, 14);
    end.writeBigUInt64LE(BigInt(this.entries.length), 24); end.writeBigUInt64LE(BigInt(this.entries.length), 32);
    end.writeBigUInt64LE(BigInt(length), 40); end.writeBigUInt64LE(BigInt(start), 48);
    const locator = Buffer.alloc(20);
    locator.writeUInt32LE(0x07064b50); locator.writeBigUInt64LE(BigInt(this.cursor), 8); locator.writeUInt32LE(1, 16);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50); eocd.writeUInt16LE(u16max, 8); eocd.writeUInt16LE(u16max, 10);
    eocd.writeUInt32LE(u32max, 12); eocd.writeUInt32LE(u32max, 16);
    await this.write(end); await this.write(locator); await this.write(eocd);
    this.finished = true;
    return this.cursor;
  }
  close() { return this.file.close(); }
}
