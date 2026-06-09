import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { v4 as uuidv4 } from "uuid";
import {
  DEFAULT_EXPIRATION_PERIOD_MS,
  DEFAULT_RATE_LIMIT,
  KEY_LIMIT,
} from "constants/index";
import { createApiKeySchema } from "schemas/account/createApiKey";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";

export class CreateApiKey extends OpenAPIRoute {
  schema = createApiKeySchema;

  async handle(c: Context) {
    try {
      const authUser = c.get("user");

      if (!authUser) {
        return createErrorResponse("Unauthorized: Valid session required", 401);
      }

      const data = await this.getValidatedData<typeof this.schema>();
      const { name, notes } = data.body;

      // Enforce the per-account active key limit
      const keyCount = await c.env.DB.prepare(
        "SELECT COUNT(*) as count FROM api_keys WHERE user_id = ? AND is_active = 1"
      )
        .bind(authUser.id)
        .first();

      if (keyCount && (keyCount.count as number) >= KEY_LIMIT) {
        return createErrorResponse(
          `You already have ${keyCount.count} active API keys (limit ${KEY_LIMIT}). Please revoke an existing key first.`,
          400
        );
      }

      const apiKey = `ev_${uuidv4()}`;
      const now = new Date();
      const createdAt = now.toISOString();
      const expiresAt = new Date(
        now.getTime() + DEFAULT_EXPIRATION_PERIOD_MS
      ).toISOString();

      const result = await c.env.DB.prepare(
        `INSERT INTO api_keys (key_value, name, email, user_id, rate_limit, notes, created_at, expires_at, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
        .bind(
          apiKey,
          name,
          authUser.email,
          authUser.id,
          DEFAULT_RATE_LIMIT,
          notes || "",
          createdAt,
          expiresAt
        )
        .run();

      return createSuccessResponse(
        c,
        {
          id: result.meta.last_row_id,
          key_value: apiKey,
          name,
          rate_limit: DEFAULT_RATE_LIMIT,
          created_at: createdAt,
          expires_at: expiresAt,
          warning:
            "Store this key securely. For security reasons it will not be shown again.",
        },
        201
      );
    } catch (error) {
      console.error("Error creating API key:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to create API key",
        500
      );
    }
  }
}
