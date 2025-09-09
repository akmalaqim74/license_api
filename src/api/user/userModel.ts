import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Base schema for user data aligned with dt_user table
const UserBaseSchema = z.object({
  email: z.string().email("Invalid email format"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  profilePictureUrl: z.string().url("Invalid URL").optional().nullable(),
  isEmailVerified: z.boolean().default(false),
  isPhoneVerified: z.boolean().default(false),
  preferencesData: z.record(z.any()).optional().nullable(),
});

// Password-related schemas
const PasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// Complete User schema with all fields
export const UserSchema = UserBaseSchema.extend({
  guid: z.string().uuid("Invalid user ID format"),
  statusId: z.number().optional().nullable(),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

export type User = z.infer<typeof UserSchema>;

// Input validation for GET /users/:guid endpoint
export const GetUserSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
});

// Input validation for POST /users endpoint (registration)
export const CreateUserInputSchema = UserBaseSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
}).pick({
  email: true,
  phoneNumber: true,
  firstName: true,
  lastName: true,
  password: true,
  profilePictureUrl: true,
});

export const CreateUserSchema = z.object({
  body: CreateUserInputSchema,
});

// Input validation for PUT /users/:guid endpoint
export const UpdateUserInputSchema = UserBaseSchema.omit({
  email: true,
  phoneNumber: true,
}).partial();

export const UpdateUserSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
  body: UpdateUserInputSchema,
});

// Input validation for DELETE /users/:guid endpoint
export const DeleteUserSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
});

// Phone verification schemas
export const VerifyPhoneSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    verificationCode: z.string().min(4, "Verification code must be at least 4 characters"),
  }),
});

// Email verification schemas
export const VerifyEmailSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    verificationToken: z.string().min(1, "Verification token is required"),
  }),
});

// Update preferences schema
export const UpdatePreferencesSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    preferences: z.record(z.any()),
  }),
});