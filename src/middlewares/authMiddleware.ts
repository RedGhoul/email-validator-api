import { Context, Next } from "hono";
import { verify } from "hono/jwt";
import { createErrorResponse } from "utils/createErrorResponse";

/**
 * Middleware to authenticate SaaS users via a JWT session token.
 *
 * Expects an `Authorization: Bearer <session-token>` header (the token issued
 * by /api/auth/login or /api/auth/register). On success the decoded user is
 * stored on the context as `user` for downstream handlers.
 */
export async function authMiddleware(c: Context, next: Next) {
  if (!c.env.JWT_SECRET) {
    return createErrorResponse(
      "Authentication is not configured on the server",
      500
    );
  }

  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return createErrorResponse(
      "Missing session token. Provide it as 'Authorization: Bearer <token>'.",
      401
    );
  }

  const token = authHeader.substring(7); // Remove "Bearer " prefix

  try {
    const payload = await verify(token, c.env.JWT_SECRET);

    c.set("user", {
      id: payload.sub as number,
      email: payload.email as string,
      name: payload.name as string,
    });

    await next();
  } catch (error) {
    return createErrorResponse("Invalid or expired session token", 401);
  }
}
