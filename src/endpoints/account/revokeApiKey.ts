import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { revokeAccountKeySchema } from "schemas/account/revokeAccountKey";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";

export class RevokeAccountKey extends OpenAPIRoute {
  schema = revokeAccountKeySchema;

  async handle(c: Context) {
    try {
      const authUser = c.get("user");

      if (!authUser) {
        return createErrorResponse("Unauthorized: Valid session required", 401);
      }

      const { keyId } = c.req.param();

      if (!keyId) {
        return createErrorResponse("Missing key ID", 400);
      }

      // Revoke only if the key belongs to the authenticated account
      const result = await c.env.DB.prepare(
        "UPDATE api_keys SET is_active = 0 WHERE id = ? AND user_id = ?"
      )
        .bind(keyId, authUser.id)
        .run();

      if (!result || result.meta.changes === 0) {
        return createErrorResponse(
          "API key not found or not owned by your account",
          404
        );
      }

      return createSuccessResponse(c, {
        message: "API key revoked successfully",
      });
    } catch (error) {
      console.error("Error revoking API key:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to revoke API key",
        500
      );
    }
  }
}
