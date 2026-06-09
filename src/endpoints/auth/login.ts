import { OpenAPIRoute } from "chanfana";
import { Context } from "hono";
import { loginSchema } from "schemas/auth/login";
import { createErrorResponse } from "utils/createErrorResponse";
import { createSuccessResponse } from "utils/createSuccessResponse";
import { verifyPassword } from "utils/password";
import { createSessionToken } from "utils/auth";

export class Login extends OpenAPIRoute {
  schema = loginSchema;

  async handle(c: Context) {
    try {
      const data = await this.getValidatedData<typeof this.schema>();
      const { password } = data.body;
      const email = data.body.email.toLowerCase().trim();

      const userRow = await c.env.DB.prepare(
        "SELECT id, email, name, password_hash FROM users WHERE email = ?"
      )
        .bind(email)
        .first();

      // Use a uniform error message to avoid leaking which emails are registered
      const invalidCredentials = () =>
        createErrorResponse("Invalid email or password", 401);

      if (!userRow) {
        // Still run a hash verification to keep timing consistent-ish
        await verifyPassword(password, "pbkdf2$100000$AAAA$AAAA");
        return invalidCredentials();
      }

      const passwordOk = await verifyPassword(
        password,
        userRow.password_hash as string
      );

      if (!passwordOk) {
        return invalidCredentials();
      }

      // Record the login timestamp
      await c.env.DB.prepare("UPDATE users SET last_login_at = ? WHERE id = ?")
        .bind(new Date().toISOString(), userRow.id)
        .run();

      const user = {
        id: userRow.id as number,
        email: userRow.email as string,
        name: userRow.name as string,
      };
      const { token, expiresAt } = await createSessionToken(c.env, user);

      return createSuccessResponse(c, {
        token,
        expires_at: expiresAt,
        user,
      });
    } catch (error) {
      console.error("Error logging in:", error);
      return createErrorResponse(
        error instanceof Error ? error.message : "Failed to log in",
        500
      );
    }
  }
}
