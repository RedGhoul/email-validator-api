import { Bool } from "chanfana";
import { z } from "zod";

export const meSchema = {
  tags: ["Authentication"],
  summary: "Get the current account",
  description:
    "Returns the profile of the user associated with the session token.",
  security: [{ BearerAuth: [] }],
  responses: {
    "200": {
      description: "Account retrieved successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            result: z.object({
              id: z.number(),
              email: z.string().email(),
              name: z.string(),
              created_at: z.string(),
              last_login_at: z.string().nullable(),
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
