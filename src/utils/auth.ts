import { sign } from "hono/jwt";
import { AuthUser, Env } from "types";

/** Session tokens are valid for 7 days. */
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

/**
 * Creates a signed JWT session token for an authenticated user.
 * The token is consumed by the auth middleware on protected routes.
 */
export async function createSessionToken(
  env: Env,
  user: AuthUser
): Promise<{ token: string; expiresAt: string }> {
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const now = Math.floor(Date.now() / 1000);
  const exp = now + SESSION_TTL_SECONDS;

  const token = await sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      iat: now,
      exp,
    },
    env.JWT_SECRET
  );

  return { token, expiresAt: new Date(exp * 1000).toISOString() };
}
