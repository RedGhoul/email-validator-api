import { Bool } from "chanfana";
import { z } from "zod";

export const listAccountKeysSchema = {
  tags: ["Account API Keys"],
  summary: "List the account's API keys",
  description:
    "Lists all API keys belonging to the authenticated account. Key values are masked.",
  security: [{ BearerAuth: [] }],
  responses: {
    "200": {
      description: "API keys retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            result: z.object({
              keys: z.array(
                z.object({
                  id: z.number(),
                  key_value: z.string(),
                  name: z.string(),
                  created_at: z.string(),
                  last_used_at: z.string().nullable(),
                  expires_at: z.string().nullable(),
                  is_active: z.boolean(),
                  rate_limit: z.number(),
                  total_requests: z.number().optional(),
                })
              ),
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
  },
};
