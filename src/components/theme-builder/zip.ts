// Zero-dependency CRC-32 + uncompressed ZIP (STORE, method 0) encoder for theme extensions.

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function encodeZip(files: Array<{ name: string; content: string }>): Blob {
  const encoder = new TextEncoder();
  const entries = files.map((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = encoder.encode(file.content);
    return { nameBytes, data, crc: crc32(data) };
  });

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const { nameBytes, data, crc } = entry;
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const chunks: BlobPart[] = [
    ...localParts,
    ...centralParts,
    eocd,
  ].map((part) => part.buffer.slice(part.byteOffset, part.byteOffset + part.byteLength) as ArrayBuffer);

  return new Blob(chunks, { type: "application/zip" });
}

export interface ExtensionExportMeta {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  toml: string;
}

export function sanitizeExtensionId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/^[^a-z0-9]+|[^a-z0-9_-]+$/g, "");
  return cleaned || "custom.theme";
}

export function isValidExtensionId(id: string): boolean {
  return /^[a-z0-9._-]*[a-z0-9_-]$/.test(id) && id.length >= 2 && id.includes(".");
}

export function isValidSemver(v: string): boolean {
  return /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?(\+[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/.test(
    v.trim(),
  );
}

export function patchTomlMetadata(
  toml: string,
  meta: { id: string; name: string; version: string; description: string; author: string },
): string {
  const escape = (val: string) =>
    `"${val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`;
  const lines = toml.split("\n");
  const seen = new Set<string>();
  const keys = ["id", "name", "version", "author", "description"] as const;
  const out: string[] = [];
  let inHeader = true;

  for (const line of lines) {
    if (inHeader && line.trim().startsWith("[")) {
      for (const k of keys) {
        if (!seen.has(k) && meta[k].trim()) {
          out.push(`${k} = ${escape(meta[k].trim())}`);
          seen.add(k);
        }
      }
      inHeader = false;
    }
    if (inHeader) {
      const m = line.match(/^(id|name|version|author|description)\s*=/);
      if (m) {
        const key = m[1] as (typeof keys)[number];
        seen.add(key);
        const value = meta[key].trim();
        if (value) {
          out.push(`${key} = ${escape(value)}`);
        }
        continue;
      }
    }
    out.push(line);
  }
  return out.join("\n");
}

export function buildThemeExtensionZip(meta: ExtensionExportMeta): Blob {
  const id = sanitizeExtensionId(meta.id);
  const name = meta.name.trim() || "Custom Theme";
  const version = isValidSemver(meta.version) ? meta.version.trim() : "1.0.0";
  const description = meta.description.trim();
  const author = meta.author.trim();

  const pluginJson: Record<string, unknown> = {
    id,
    name,
    version,
    contributes: {
      themes: ["theme.toml"],
    },
  };
  if (description) {
    pluginJson.description = description;
  }

  const finalToml = patchTomlMetadata(meta.toml, {
    id,
    name,
    version,
    description,
    author,
  });

  return encodeZip([
    { name: "plugin.json", content: JSON.stringify(pluginJson, null, 2) + "\n" },
    { name: "theme.toml", content: finalToml.endsWith("\n") ? finalToml : finalToml + "\n" },
  ]);
}
