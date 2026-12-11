import { normalizeText } from "./rules";

/**
 * Claim and text digests, matching the contract's hashlib usage exactly:
 * SHA-256 over the UTF-8 bytes of the whitespace-normalised text.
 */

function toHex(buffer: ArrayBuffer): string {
  const view = new Uint8Array(buffer);
  let out = "";
  for (const byte of view) out += byte.toString(16).padStart(2, "0");
  return out;
}

function subtle(): SubtleCrypto | null {
  const available = globalThis.crypto?.subtle;
  return available ?? null;
}

export async function sha256Hex(text: string): Promise<string | null> {
  const api = subtle();
  if (!api) return null;
  const bytes = new TextEncoder().encode(text);
  try {
    const digest = await api.digest("SHA-256", bytes);
    return toHex(digest);
  } catch {
    return null;
  }
}

export async function hashClaim(claim: string): Promise<string | null> {
  return sha256Hex(normalizeText(claim));
}

export function shortHash(hash: string | null | undefined, size = 8): string {
  if (!hash) return "—";
  return hash.slice(0, size);
}
