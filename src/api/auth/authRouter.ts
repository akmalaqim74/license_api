import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  AuthResponseSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  GuestAuthResponseSchema,
  GuestUserSchema,
  LoginSchema,
  LogoutSchema,
  RefreshResponseSchema,
  RefreshTokenSchema,
  RegisterSchema,
  ResetPasswordSchema,
  SendPhoneVerificationSchema,
  VerifyEmailTokenSchema,
  VerifyPhoneCodeSchema,
} from "@/api/auth/authModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { authController } from "./authController";

export const authRegistry = new OpenAPIRegistry();
export const authRouter: Router = express.Router();

// Register schemas
authRegistry.register("AuthResponse", AuthResponseSchema);
authRegistry.register("RefreshResponse", RefreshResponseSchema);
authRegistry.register("GuestAuthResponse", GuestAuthResponseSchema);

// POST /auth/register - Register new user
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/register",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: RegisterSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(AuthResponseSchema, "User registered successfully", 201),
});

authRouter.post("/register", validateRequest(RegisterSchema), authController.register);

// POST /auth/login - Login user
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/login",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: LoginSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(AuthResponseSchema, "Login successful"),
});

authRouter.post("/login", validateRequest(LoginSchema), authController.login);

// POST /auth/refresh - Refresh access token
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/refresh",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: RefreshTokenSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(RefreshResponseSchema, "Token refreshed successfully"),
});

authRouter.post("/refresh", validateRequest(RefreshTokenSchema), authController.refreshToken);

// POST /auth/guest - Create guest user session
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/guest",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: GuestUserSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(GuestAuthResponseSchema, "Guest session created successfully", 201),
});

authRouter.post("/guest", validateRequest(GuestUserSchema), authController.createGuestUser);

// POST /auth/logout - Logout user
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/logout",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: LogoutSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Logged out successfully"),
});

authRouter.post("/logout", validateRequest(LogoutSchema), authController.logout);

// POST /auth/phone/send - Send phone verification code
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/phone/send",
  tags: ["Authentication", "Phone Verification"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: SendPhoneVerificationSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean(), code: z.string().optional() }), "Verification code sent successfully"),
});

authRouter.post("/phone/send", validateRequest(SendPhoneVerificationSchema), authController.sendPhoneVerification);

// POST /auth/phone/verify - Verify phone verification code
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/phone/verify",
  tags: ["Authentication", "Phone Verification"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: VerifyPhoneCodeSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Phone verified successfully"),
});

authRouter.post("/phone/verify", validateRequest(VerifyPhoneCodeSchema), authController.verifyPhoneCode);

// POST /auth/forgot-password - Send password reset email
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/forgot-password",
  tags: ["Authentication", "Password Reset"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: ForgotPasswordSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Password reset email sent"),
});

authRouter.post("/forgot-password", validateRequest(ForgotPasswordSchema), authController.forgotPassword);

// POST /auth/reset-password - Reset password with token
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/reset-password",
  tags: ["Authentication", "Password Reset"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: ResetPasswordSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Password reset successfully"),
});

authRouter.post("/reset-password", validateRequest(ResetPasswordSchema), authController.resetPassword);

// POST /auth/change-password - Change password for authenticated user
authRegistry.registerPath({
  method: "post",
  path: "/api/v1/auth/change-password",
  tags: ["Authentication"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: ChangePasswordSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Password changed successfully"),
  security: [{ bearerAuth: [] }],
});

authRouter.post("/change-password", validateRequest(ChangePasswordSchema), authController.changePassword);

// GET /auth/verify - Verify access token
authRegistry.registerPath({
  method: "get",
  path: "/api/v1/auth/verify",
  tags: ["Authentication"],
  responses: createApiResponse(z.object({ user: z.any() }), "Token verified successfully"),
  security: [{ bearerAuth: [] }],
});

authRouter.get("/verify", authController.verifyToken);

// GET /auth/verify-guest - Verify guest token
authRegistry.registerPath({
  method: "get",
  path: "/api/v1/auth/verify-guest",
  tags: ["Authentication"],
  responses: createApiResponse(z.object({ sessionId: z.string() }), "Guest token verified successfully"),
  security: [{ guestAuth: [] }],
});

authRouter.get("/verify-guest", authController.verifyGuestToken);

// GET /auth/me - Get current user info (protected route)
authRegistry.registerPath({
  method: "get",
  path: "/api/v1/auth/me",
  tags: ["Authentication"],
  responses: createApiResponse(z.object({ user: z.any() }), "User information retrieved successfully"),
  security: [{ bearerAuth: [] }],
});

authRouter.get("/me", authController.getCurrentUser);