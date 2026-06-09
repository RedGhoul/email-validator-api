import { Bool } from "chanfana";
import { z } from "zod";

export const revokeAccountKeySchema = {
  tags: ["Account API Keys"],
  summary: "Revoke an API key",
  description: "Revokes (deactivates) an API key owned by the authenticated account.",
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({
      keyId: z.string({
        description: "ID of the API key to revoke",
      }),
    }),
  },
  responses: {
    "200": {
      description: "API key revoked successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            result: z.object({
              message: z.string(),
            }),
          }),
        },
      },
    },
    "401": {
      description: "Unauthorized: Missing or invalid session token",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            error: z.object({
              message: z.string(),
              code: z.number(),
            }),
          }),
        },
      },
    },
    "404": {
      description: "API key not found or not owned by the account",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            error: z.object({
              message: z.string(),
              code: z.number(),
            }),
          }),
        },
      },
    },
  },
};
