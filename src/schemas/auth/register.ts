import { Bool } from "chanfana";
import { z } from "zod";

export const registerSchema = {
  tags: ["Authentication"],
  summary: "Register a new account",
  description:
    "Creates a new user account and returns a session token for immediate login.",
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            email: z
              .string({
                description: "Email address for the account",
                required_error: "Email address is required",
              })
              .email("Please provide a valid email address"),
            password: z
              .string({
                description: "Account password",
                required_error: "Password is required",
              })
              .min(8, "Password must be at least 8 characters")
              .max(128, "Password must be 128 characters or less"),
            name: z
              .string({
                description: "Your name or organization name",
                required_error: "Name is required",
              })
              .min(1, "Name cannot be empty")
              .max(100, "Name must be 100 characters or less"),
          }),
        },
      },
    },
  },
  responses: {
    "201": {
      description: "Account created successfully",
      content: {
        "application/json": {
          schema: z.object({
            success: Bool(),
            result: z.object({
              token: z.string(),
              expires_at: z.string(),
              user: z.object({
                id: z.number(),
                email: z.string().email(),
                name: z.string(),
              }),
            }),
          }),
        },
      },
    },
    "409": {
      description: "An account with this email already exists",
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
    "500": {
      description: "Server error while creating the account",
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
