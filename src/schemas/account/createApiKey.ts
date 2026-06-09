import { Bool } from "chanfana";
import { z } from "zod";

export const createApiKeySchema = {
  tags: ["Account API Keys"],
  summary: "Create an API key",
  description:
    "Creates a new API key for the authenticated account. The key value is returned only once.",
  security: [{ BearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            name: z
              .string({
                description: "Name for the API key (for reference)",
                required_error: "Name is required",
              })
              .min(1, "Name cannot be empty")
              .max(100, "Name must be 100 characters or less"),
            notes: z
              .string({
                description: "Optional notes about the key's intended use",
              })
              .max(500, "Notes must be 500 characters or less")
              .optional(),
          }),
        },
      },
    },
  },
  responses: {
    "201": {
      description: "API key created successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            result: z.object({
              id: z.number(),
              key_value: z.string(),
              name: z.string(),
              rate_limit: z.number(),
              created_at: z.string(),
              expires_at: z.string(),
              warning: z.string(),
            }),
          }),
        },
      },
    },
    "400": {
      description: "Invalid request or key limit reached",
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
