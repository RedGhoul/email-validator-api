/**
 * Password hashing utilities using the Web Crypto API (PBKDF2).
 *
 * Cloudflare Workers don't ship Node's `bcrypt`, but the Web Crypto API is
 * available globally, so we derive a key with PBKDF2-HMAC-SHA256 and store it
 * in a self-describing format: `pbkdf2$<iterations>$<saltB64>$<hashB64>`.
 */

const ITERATIONS = 100_000;
const KEY_LENGTH_BYTES = 32;
const HASH = "SHA-256";

function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Length-independent comparison to avoid leaking timing information. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<ArrayBuffer> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt.buffer as ArrayBuffer, iterations, hash: HASH },
    keyMaterial,
    KEY_LENGTH_BYTES * 8
  );
}

/** Hashes a plaintext password for storage. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await deriveKey(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${bufToBase64(salt.buffer)}$${bufToBase64(
    derived
  )}`;
}

/** Verifies a plaintext password against a stored hash. */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  try {
    const [scheme, iterStr, saltB64, hashB64] = stored.split("$");
    if (scheme !== "pbkdf2") return false;

    const iterations = parseInt(iterStr, 10);
    const salt = base64ToBytes(saltB64);
    const derived = await deriveKey(password, salt, iterations);

    return timingSafeEqual(bufToBase64(derived), hashB64);
  } catch {
    return false;
  }
}
