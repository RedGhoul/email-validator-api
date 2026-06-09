import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { registerSchema } from "schemas/auth/register";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";
import { hashPassword } from "utils/password";
import { createSessionToken } from "utils/auth";

export class Register extends OpenAPIRoute {
  schema = registerSchema;

  async handle(c: Context) {
    try {
      const data = await this.getValidatedData<typeof this.schema>();
      const { name, password } = data.body;
      const email = data.body.email.toLowerCase().trim();

      // Reject if an account already exists for this email
      const existing = await c.env.DB.prepare(
        "SELECT id FROM users WHERE email = ?"
      )
        .bind(email)
        .first();

      if (existing) {
        return createErrorResponse(
          "An account with this email already exists. Please log in instead.",
          409
        );
      }

      const passwordHash = await hashPassword(password);
      const createdAt = new Date().toISOString();

      const result = await c.env.DB.prepare(
        `INSERT INTO users (email, password_hash, name, created_at)
         VALUES (?, ?, ?, ?)`
      )
        .bind(email, passwordHash, name, createdAt)
        .run();

      const userId = result.meta.last_row_id;

      // Claim any pre-existing email-verified keys for this account
      await c.env.DB.prepare(
        "UPDATE api_keys SET user_id = ? WHERE email = ? AND user_id IS NULL"
      )
        .bind(userId, email)
        .run();

      const user = { id: userId, email, name };
      const { token, expiresAt } = await createSessionToken(c.env, user);

      return createSuccessResponse(
        c,
        {
          token,
          expires_at: expiresAt,
          user,
        },
        201
      );
    } catch (error) {
      console.error("Error registering account:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to create account",
        500
      );
    }
  }
}
