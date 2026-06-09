import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { listAccountKeysSchema } from "schemas/account/listAccountKeys";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";

export class ListAccountKeys extends OpenAPIRoute {
  schema = listAccountKeysSchema;

  async handle(c: Context) {
    try {
      const authUser = c.get("user");

      if (!authUser) {
        return createErrorResponse("Unauthorized: Valid session required", 401);
      }

      const results = await c.env.DB.prepare(
        `SELECT id, key_value, name, created_at, last_used_at,
         expires_at, is_active, rate_limit, total_requests
         FROM api_keys
         WHERE user_id = ?
         ORDER BY created_at DESC`
      )
        .bind(authUser.id)
        .all();

      // Mask the API keys (show only first and last 4 chars)
      const maskedResults = results.results?.map((key: any) => {
        const keyValue = key.key_value as string;
        const maskedKey =
          keyValue.length > 8
            ? `${keyValue.substring(0, 4)}...${keyValue.substring(
                keyValue.length - 4
              )}`
            : keyValue;

        return { ...key, key_value: maskedKey };
      });

      return createSuccessResponse(c, {
        keys: maskedResults || [],
      });
    } catch (error) {
      console.error("Error listing API keys:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to fetch API keys",
        500
      );
    }
  }
}
