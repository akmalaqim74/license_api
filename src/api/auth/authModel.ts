import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Authentication request schemas
export const LoginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    deviceId: z.string().optional(),
    deviceType: z.enum(["ios", "android", "web"]).optional(),
  }),
});

export const RegisterSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format"),
    phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
    profilePictureUrl: z.string().url("Invalid URL").optional().nullable(),
    deviceId: z.string().optional(),
    deviceType: z.enum(["ios", "android", "web"]).optional(),
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }),
});

export const RefreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
  }),
});

export const ForgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format"),
  }),
});

export const ResetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Reset token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }),
});

export const ChangePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(8, "Current password must be at least 8 characters"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
  }).refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }),
});

// Phone verification schemas
export const SendPhoneVerificationSchema = z.object({
  body: z.object({
    phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
  }),
});

export const VerifyPhoneCodeSchema = z.object({
  body: z.object({
    phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
    verificationCode: z.string().min(4, "Verification code must be at least 4 characters"),
  }),
});

// Email verification schemas
export const SendEmailVerificationSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format"),
  }),
});

export const VerifyEmailTokenSchema = z.object({
  params: z.object({
    token: z.string().min(1, "Verification token is required"),
  }),
});

// Logout schema
export const LogoutSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
    allDevices: z.boolean().optional().default(false),
  }),
});

// Auth response schemas
export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  tokenType: z.string().default("Bearer"),
  expiresIn: z.number(),
  user: z.object({
    guid: z.string().uuid(),
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    phoneNumber: z.string(),
    profilePictureUrl: z.string().nullable(),
    isEmailVerified: z.boolean(),
    isPhoneVerified: z.boolean(),
    preferencesData: z.record(z.any()).nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
  }),
});

export const RefreshResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  tokenType: z.string().default("Bearer"),
  expiresIn: z.number(),
});

// Guest user schema for guest checkout
export const GuestUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
    email: z.string().email("Invalid email format").optional().nullable(),
    deviceId: z.string().optional(),
    deviceType: z.enum(["ios", "android", "web"]).optional(),
  }),
});

export const GuestAuthResponseSchema = z.object({
  guestToken: z.string(),
  tokenType: z.string().default("Guest"),
  expiresIn: z.number(),
  guestUser: z.object({
    sessionId: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    phoneNumber: z.string(),
    email: z.string().nullable(),
    isGuest: z.boolean().default(true),
  }),
});

// Social login schemas (for future implementation)
export const SocialLoginSchema = z.object({
  body: z.object({
    provider: z.enum(["google", "facebook", "apple"]),
    accessToken: z.string().min(1, "Access token is required"),
    idToken: z.string().optional(),
    deviceId: z.string().optional(),
    deviceType: z.enum(["ios", "android", "web"]).optional(),
  }),
});

// Two-factor authentication schemas (for future implementation)
export const Enable2FASchema = z.object({
  body: z.object({
    method: z.enum(["sms", "email", "authenticator"]),
  }),
});

export const Verify2FASchema = z.object({
  body: z.object({
    code: z.string().min(4, "Verification code must be at least 4 characters"),
    method: z.enum(["sms", "email", "authenticator"]),
  }),
});

export const Disable2FASchema = z.object({
  body: z.object({
    currentPassword: z.string().min(8, "Current password is required"),
    code: z.string().min(4, "Verification code is required"),
  }),
});

// Types
export type LoginRequest = z.infer<typeof LoginSchema>['body'];
export type RegisterRequest = z.infer<typeof RegisterSchema>['body'];
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export type RefreshResponse = z.infer<typeof RefreshResponseSchema>;
export type GuestUserRequest = z.infer<typeof GuestUserSchema>['body'];
export type GuestAuthResponse = z.infer<typeof GuestAuthResponseSchema>;