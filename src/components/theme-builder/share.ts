export async function encodeShareHash(toml: string, dark: boolean): Promise<string | null> {
  const payload = JSON.stringify({ d: dark ? 1 : 0, t: toml });
  const bytes = new TextEncoder().encode(payload);
  if (bytes.length > MAX_THEME_BYTES) return null;

  if (typeof CompressionStream !== "undefined") {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      return `#t=z.${toBase64Url(compressed)}`;
    } catch {
      // Fall through to uncompressed payload.
    }
  }
  return `#t=u.${toBase64Url(bytes)}`;
}

// Keep the decoded JSON within the same budget as the desktop theme link.
const MAX_THEME_BYTES = 1024 * 1024;

export async function decodeShareHash(
  hash: string,
): Promise<{ toml: string; dark: boolean } | null> {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  const params = new URLSearchParams(raw);
  const token = params.get("t");
  if (!token || token.length < 3 || token.length > 2 * MAX_THEME_BYTES) return null;

  try {
    let bytes: Uint8Array;
    if (token.startsWith("z.")) {
      if (typeof DecompressionStream === "undefined") return null;
      const compressed = fromBase64Url(token.slice(2));
      const copy = new Uint8Array(compressed.byteLength);
      copy.set(compressed);
      const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      let size = 0;
      const bounded = stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.byteLength;
          if (size > MAX_THEME_BYTES) throw new RangeError("Theme link too large");
          controller.enqueue(chunk);
        },
      }));
      bytes = new Uint8Array(await new Response(bounded).arrayBuffer());
    } else if (token.startsWith("u.")) {
      bytes = fromBase64Url(token.slice(2));
    } else {
      return null;
    }

    if (bytes.length > MAX_THEME_BYTES) return null;
    const parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as {
      d?: number;
      t?: string;
    };
    if (typeof parsed?.t !== "string" || !parsed.t.trim()) return null;
    return {
      toml: parsed.t,
      dark: parsed.d === 1,
    };
  } catch {
    return null;
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}
