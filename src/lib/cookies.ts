import { createHmac } from "crypto";

const COOKIE_SECRET = process.env.COOKIE_SECRET || "rmint-dev-secret-change-in-production-abc123";

export function signValue(value: string): string {
  const signature = createHmac("sha256", COOKIE_SECRET)
    .update(value)
    .digest("base64url");
  return `${value}.${signature}`;
}

export function verifySignedValue(signed: string): string | null {
  const lastDot = signed.lastIndexOf(".");
  if (lastDot === -1) return null;

  const value = signed.substring(0, lastDot);
  const expected = signValue(value);

  if (expected !== signed) return null;
  return value;
}

export function setSignedRoleCookie(response: Response, role: string, maxAge = 30 * 24 * 60 * 60): Response {
  const signed = signValue(role);
  response.headers.append(
    "Set-Cookie",
    `rmint-platform-role=${signed}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
  );
  return response;
}

export function clearRoleCookie(response: Response): Response {
  response.headers.append(
    "Set-Cookie",
    "rmint-platform-role=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
  );
  return response;
}
