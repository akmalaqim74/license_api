import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CreateUserInputSchema,
  CreateUserSchema,
  DeleteUserSchema,
  GetUserSchema,
  UpdateUserInputSchema,
  UpdateUserSchema,
  UpdatePreferencesSchema,
  UserSchema,
  VerifyEmailSchema,
  VerifyPhoneSchema
} from "@/api/user/userModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { userController } from "./userController";

export const userRegistry = new OpenAPIRegistry();
export const userRouter: Router = express.Router();

// Register User schema
userRegistry.register("User", UserSchema);

// GET /users - Get all users
userRegistry.registerPath({
  method: "get",
  path: "/api/v1/users",
  tags: ["User"],
  request: {
    query: z.object({
      limit: z.string().optional(),
      offset: z.string().optional(),
    }),
  },
  responses: createApiResponse(z.array(UserSchema), "Success"),
});

userRouter.get("/", userController.getUsers);

// GET /users/:guid - Get user by GUID
userRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{guid}",
  tags: ["User"],
  request: { params: GetUserSchema.shape.params },
  responses: createApiResponse(UserSchema, "Success"),
});

userRouter.get("/:guid", validateRequest(GetUserSchema), userController.getUser);

// POST /users - Create new user (registration)
userRegistry.registerPath({
  method: "post",
  path: "/api/v1/users",
  tags: ["User"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateUserInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "User created successfully", 201),
});

userRouter.post("/", validateRequest(CreateUserSchema), userController.createUser);

// PUT /users/:guid - Update user
userRegistry.registerPath({
  method: "put",
  path: "/api/v1/users/{guid}",
  tags: ["User"],
  request: {
    params: UpdateUserSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateUserInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "User updated successfully"),
});

userRouter.put("/:guid", validateRequest(UpdateUserSchema), userController.updateUser);

// DELETE /users/:guid - Delete user
userRegistry.registerPath({
  method: "delete",
  path: "/api/v1/users/{guid}",
  tags: ["User"],
  request: { params: DeleteUserSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "User deleted successfully"),
});

userRouter.delete("/:guid", validateRequest(DeleteUserSchema), userController.deleteUser);

// POST /users/:guid/verify-phone - Verify phone number
userRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{guid}/verify-phone",
  tags: ["User"],
  request: {
    params: VerifyPhoneSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: VerifyPhoneSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Phone number verified successfully"),
});

userRouter.post("/:guid/verify-phone", validateRequest(VerifyPhoneSchema), userController.verifyPhoneNumber);

// POST /users/:guid/verify-email - Verify email
userRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{guid}/verify-email",
  tags: ["User"],
  request: {
    params: VerifyEmailSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: VerifyEmailSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Email verified successfully"),
});

userRouter.post("/:guid/verify-email", validateRequest(VerifyEmailSchema), userController.verifyEmail);

// PUT /users/:guid/preferences - Update user preferences
userRegistry.registerPath({
  method: "put",
  path: "/api/v1/users/{guid}/preferences",
  tags: ["User"],
  request: {
    params: UpdatePreferencesSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdatePreferencesSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Preferences updated successfully"),
});

userRouter.put("/:guid/preferences", validateRequest(UpdatePreferencesSchema), userController.updatePreferences);