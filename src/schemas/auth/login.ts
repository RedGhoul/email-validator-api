import { Bool } from "chanfana";
import { z } from "zod";

export const loginSchema = {
  tags: ["Authentication"],
  summary: "Log in to an account",
  description:
    "Authenticates with email and password and returns a session token.",
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            email: z
              .string({
                description: "Account email address",
                required_error: "Email address is required",
              })
              .email("Please provide a valid email address"),
            password: z.string({
              description: "Account password",
              required_error: "Password is required",
            }),
          }),
        },
      },
    },
  },
  responses: {
    "200": {
      description: "Logged in successfully",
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
    "401": {
      description: "Invalid email or password",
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
      description: "Server error while logging in",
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
