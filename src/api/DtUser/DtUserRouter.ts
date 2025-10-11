// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
extendZodWithOpenApi(z);
import { z } from "zod";

// ================== CLASS IMPORTS ==================
import {
    DtUserDtoSchema,
    RegisterUserSchema,
    LoginUserSchema,
    GuestLoginSchema,
    OAuthLoginSchema,
    UpdateDtUserSchema
} from "./DtUserModel";
import { User_Controller } from "./DtUserController";

// Initialize OpenAPI Registry and Express Router
export const DtUserRegistry = new OpenAPIRegistry();
export const DtUserRouter: Router = express.Router();

// ================== OPENAPI COMPONENTS ==================
DtUserRegistry.register("DtUser", DtUserDtoSchema);

// Response schema for authentication
const AuthResponseSchema = z.object({
    user: DtUserDtoSchema,
    token: z.string()
});

// ================== REGISTER USER ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/register",
    tags: ["DtUser"],
    summary: "Register a new user",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: RegisterUserSchema
                }
            }
        }
    },
    responses: createApiResponse(AuthResponseSchema, "User registered successfully")
});

DtUserRouter.post(
    "/register",
    validateRequest(RegisterUserSchema),
    User_Controller.register
);

// ================== LOGIN USER ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/login",
    tags: ["DtUser"],
    summary: "Login user",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: LoginUserSchema
                }
            }
        }
    },
    responses: createApiResponse(AuthResponseSchema, "Login successful")
});

DtUserRouter.post(
    "/login",
    validateRequest(LoginUserSchema),
    User_Controller.login
);

// ================== GUEST LOGIN ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/guest-login",
    tags: ["DtUser"],
    summary: "Guest login",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: GuestLoginSchema
                }
            }
        }
    },
    responses: createApiResponse(AuthResponseSchema, "Guest login successful")
});

DtUserRouter.post(
    "/guest-login",
    validateRequest(GuestLoginSchema),
    User_Controller.guestLogin
);

// ================== OAUTH LOGIN ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/oauth-login",
    tags: ["DtUser"],
    summary: "OAuth login (Supabase, Google, Facebook, etc.)",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: OAuthLoginSchema
                }
            }
        }
    },
    responses: createApiResponse(AuthResponseSchema, "OAuth login successful")
});

DtUserRouter.post(
    "/oauth-login",
    validateRequest(OAuthLoginSchema),
    User_Controller.oauthLogin
);

// ================== INITIATE OAUTH ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/oauth/initiate",
    tags: ["DtUser"],
    summary: "Initiate OAuth sign in with provider",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        provider: z.enum(['google', 'facebook', 'github', 'azure', 'apple']),
                        redirectTo: z.string().url().default('{{baseurl}}/api/v1/dt-user/oauth/callback').optional()
                    })
                }
            }
        }
    },
    responses: createApiResponse(
        z.object({
            url: z.string(),
            provider: z.string()
        }),
        "OAuth URL generated successfully"
    )
});

DtUserRouter.post(
    "/oauth/initiate",
    validateRequest(z.object({
        provider: z.enum(['google', 'facebook', 'github', 'azure', 'apple']),
        redirectTo: z.string().url().optional()
    })),
    User_Controller.initiateOAuth
);

// ================== OAUTH CALLBACK ==================

DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/oauth/callback",
    tags: ["DtUser"],
    summary: "Handle OAuth callback from Supabase",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        access_token: z.string()
                    })
                }
            }
        }
    },
    responses: createApiResponse(
        z.object({
            user: DtUserDtoSchema,
            token: z.string()
        }),
        "OAuth callback processed successfully"
    )
});

DtUserRouter.post(
    "/oauth/callback",
    validateRequest(z.object({
        access_token: z.string()
    })),
    User_Controller.oauthCallback
);

DtUserRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user/oauth/callback",
    tags: ["DtUser"],
    summary: "OAuth callback handler (browser redirect)",
    responses: {
        "200": {
            description: "HTML page that uses AJAX to process OAuth token",
            content: {
                "text/html": {
                    schema: { type: "string" }
                }
            }
        }
    }
});

DtUserRouter.get(
    "/oauth/callback",
    User_Controller.oauthCallbackGet
);
// ================== SIGN OUT ==================
DtUserRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user/signout",
    tags: ["DtUser"],
    summary: "Sign out user",
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "Signed out successfully"
    )
});

DtUserRouter.post(
    "/signout",
    User_Controller.signOut
);

// ================== GET USER BY ID ==================
DtUserRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user/{id}",
    tags: ["DtUser"],
    summary: "Get user by ID",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(DtUserDtoSchema, "Success")
});

DtUserRouter.get(
    "/:id",
    User_Controller.findById
);

// ================== GET USER BY GUID ==================
DtUserRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user/guid/{guid}",
    tags: ["DtUser"],
    summary: "Get user by GUID",
    request: {
        params: z.object({
            guid: z.string().uuid().openapi({ description: "User GUID", example: "550e8400-e29b-41d4-a716-446655440000" })
        })
    },
    responses: createApiResponse(DtUserDtoSchema, "Success")
});

DtUserRouter.get(
    "/guid/:guid",
    User_Controller.findByGuid
);

// ================== GET ALL USERS ==================
DtUserRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user",
    tags: ["DtUser"],
    summary: "Get all users",
    request: {
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "10" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserRouter.get(
    "/",
    User_Controller.findAll
);

// ================== UPDATE USER ==================
DtUserRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user/{id}",
    tags: ["DtUser"],
    summary: "Update an existing user",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateDtUserSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserDtoSchema, "User updated successfully")
});

DtUserRouter.put(
    "/:id",
    validateRequest(UpdateDtUserSchema),
    User_Controller.update
);

// ================== UPDATE PASSWORD ==================
DtUserRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user/{id}/password",
    tags: ["DtUser"],
    summary: "Update user password",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        newPassword: z.string().min(6).max(255)
                    })
                }
            }
        }
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "Password updated successfully"
    )
});

DtUserRouter.put(
    "/:id/password",
    validateRequest(z.object({ newPassword: z.string().min(6).max(255) })),
    User_Controller.updatePassword
);

// ================== DELETE USER ==================
DtUserRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user/{id}",
    tags: ["DtUser"],
    summary: "Delete a user (soft delete)",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User deleted successfully"
    )
});

DtUserRouter.delete(
    "/:id",
    User_Controller.delete
);

export default DtUserRouter;
