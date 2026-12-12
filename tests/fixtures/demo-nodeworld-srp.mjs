// Cognito-compatible SRP challenge for the three synthetic accounts only.
// This is a local fixture, not an identity provider for real users.
import { createHash, createHmac, getDiffieHellman, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

const n = BigInt("0x" + getDiffieHellman("modp15").getPrime("hex"));
const g = 2n;
const hash = (...parts) => createHash("sha256").update(Buffer.concat(parts)).digest();
const number = buffer => BigInt("0x" + buffer.toString("hex"));
function padded(value) {
  const hex = value.toString(16);
  return Buffer.from(hex.length % 2 ? "0" + hex : /^[89a-f]/i.test(hex) ? "00" + hex : hex, "hex");
}
const k = number(hash(padded(n), padded(g)));
function power(base, exponent) {
  let out = 1n;
  for (; exponent; exponent >>= 1n, base = base * base % n) {
    if (exponent & 1n) out = out * base % n;
  }
  return out;
}

export function demoSrpChallenge(pool, user, password, clientPublic) {
  if (typeof clientPublic !== "string" || !/^[\da-f]{1,768}$/i.test(clientPublic)) return null;
  const a = BigInt("0x" + clientPublic);
  if (a <= 0n || a >= n) return null;
  const salt = number(randomBytes(16));
  const b = number(randomBytes(32));
  const x = number(hash(padded(salt), hash(Buffer.from(pool + user + ":" + password))));
  const v = power(g, x);
  const challenge = (k * v + power(g, b)) % n;
  const u = number(hash(padded(a), padded(challenge)));
  const shared = power(a * power(v, u) % n, b);
  const key = Buffer.from(hkdfSync("sha256", padded(shared), padded(u), "Caldera Derived Key", 16));
  const secret = randomBytes(32);
  const parameters = { USERNAME: user, USER_ID_FOR_SRP: user, SRP_B: challenge.toString(16),
    SALT: salt.toString(16), SECRET_BLOCK: secret.toString("base64") };
  return {
    parameters,
    verify(values) {
      if (values?.USERNAME !== user || values.PASSWORD_CLAIM_SECRET_BLOCK !== parameters.SECRET_BLOCK ||
          typeof values.TIMESTAMP !== "string" || values.TIMESTAMP.length > 40 ||
          !/^[\w /:+-]+$/.test(values.TIMESTAMP) ||
          typeof values.PASSWORD_CLAIM_SIGNATURE !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(values.PASSWORD_CLAIM_SIGNATURE)) return false;
      const actual = Buffer.from(values.PASSWORD_CLAIM_SIGNATURE, "base64");
      const expected = createHmac("sha256", key).update(pool + user).update(secret).update(values.TIMESTAMP).digest();
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    },
  };
}
