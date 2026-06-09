import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { meSchema } from "schemas/auth/me";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";

export class Me extends OpenAPIRoute {
  schema = meSchema;

  async handle(c: Context) {
    try {
      // Set by authMiddleware
      const authUser = c.get("user");

      if (!authUser) {
        return createErrorResponse("Unauthorized: Valid session required", 401);
      }

      const userRow = await c.env.DB.prepare(
        "SELECT id, email, name, created_at, last_login_at FROM users WHERE id = ?"
      )
        .bind(authUser.id)
        .first();

      if (!userRow) {
        return createErrorResponse("Account no longer exists", 401);
      }

      return createSuccessResponse(c, userRow);
    } catch (error) {
      console.error("Error fetching account:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to fetch account",
        500
      );
    }
  }
}
