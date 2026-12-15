import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "dg_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function sha256Equal(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptHash(password, storedHash) {
  const raw = String(storedHash).trim();
  // Support both "scrypt:<salt>:<hash>" (safe in .env.local) and "scrypt$<salt>$<hash>"
  const delimiter = raw.startsWith("scrypt:") ? ":" : "$";
  const parts = raw.split(delimiter);
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, saltHex, keyHex] = parts;
  if (!saltHex || !keyHex) return false;

  const expectedKey = Buffer.from(keyHex, "hex");
  const derivedKey = crypto.scryptSync(String(password), saltHex, expectedKey.length);
  if (derivedKey.length !== expectedKey.length) return false;
  return crypto.timingSafeEqual(derivedKey, expectedKey);
}

export function getAuthConfigStatus() {
  const username = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const plainPassword = process.env.ADMIN_PASSWORD;
  const authSecret = process.env.AUTH_SECRET;

  const missing = [];
  if (!username) missing.push("ADMIN_USERNAME");
  if (!passwordHash && !plainPassword) {
    missing.push("ADMIN_PASSWORD_HASH or ADMIN_PASSWORD");
  }
  if (!authSecret || authSecret.length < 32) {
    missing.push("AUTH_SECRET (minimum 32 characters)");
  }

  return {
    configured: missing.length === 0,
    missing,
  };
}

export function verifyAdminCredentials(username, password) {
  const status = getAuthConfigStatus();
  if (!status.configured) {
    throw new Error(
      `Admin authentication is not configured. Missing: ${status.missing.join(", ")}`
    );
  }

  const expectedUsername = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const plainPassword = process.env.ADMIN_PASSWORD;

  const usernameValid = sha256Equal(username ?? "", expectedUsername);
  const passwordValid = passwordHash
    ? verifyScryptHash(password ?? "", passwordHash)
    : sha256Equal(password ?? "", plainPassword);

  return usernameValid && passwordValid;
}

export function createSessionToken(username, secret = process.env.AUTH_SECRET) {
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters.");
  }

  const now = Date.now();
  const payload = {
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token, secret = process.env.AUTH_SECRET) {
  if (!token || !secret || secret.length < 32) return null;

  const parts = String(token).split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  const bufProvided = Buffer.from(providedSig, "utf8");
  const bufExpected = Buffer.from(expectedSig, "utf8");
  if (
    bufProvided.length !== bufExpected.length ||
    !crypto.timingSafeEqual(bufProvided, bufExpected)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    );
    if (!payload?.sub || !payload?.exp || payload.exp <= Date.now()) {
      return null;
    }
    return { username: payload.sub, exp: payload.exp };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
