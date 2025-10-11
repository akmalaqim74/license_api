// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
extendZodWithOpenApi(z);
import { z } from "zod";

// ================== CLASS IMPORTS ==================
import { CreateDtUserRoleSchema, DtUserRoleDto, DtUserRoleDtoSchema, UpdateDtUserRoleSchema } from "./DtUserRoleModel";
import { UserRole_Controller } from "./DtUserRoleController";

// Initialize OpenAPI Registry and Express Router
export const DtUserRoleRegistry = new OpenAPIRegistry();
export const DtUserRoleRouter: Router = express.Router();

// ================== OPENAPI COMPONENTS ==================
DtUserRoleRegistry.register("DtUserRole", DtUserRoleDtoSchema);

// ================== GET USER ROLE BY ID ==================
DtUserRoleRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-role/{id}",
    tags: ["DtUserRole"],
    summary: "Get user role by ID",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Role ID", example: "1" })
        })
    },
    responses: createApiResponse(DtUserRoleDtoSchema, "Success")
});

DtUserRoleRouter.get(
    "/:id",
    UserRole_Controller.findById
);

// ================== GET ALL ROLES FOR A USER ==================
DtUserRoleRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-role/user/{userId}",
    tags: ["DtUserRole"],
    summary: "Get all roles for a user",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(z.array(DtUserRoleDtoSchema), "Success")
});

DtUserRoleRouter.get(
    "/user/:userId",
    UserRole_Controller.findByUserId
);

// ================== GET ACTIVE ROLES FOR A USER ==================
DtUserRoleRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-role/user/{userId}/active",
    tags: ["DtUserRole"],
    summary: "Get active roles for a user",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(z.array(DtUserRoleDtoSchema), "Success")
});

DtUserRoleRouter.get(
    "/user/:userId/active",
    UserRole_Controller.findActiveByUserId
);

// ================== CHECK IF USER HAS ROLE ==================
DtUserRoleRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-role/user/{userId}/has/{roleName}",
    tags: ["DtUserRole"],
    summary: "Check if user has a specific role",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" }),
            roleName: z.string().openapi({ description: "Role name", example: "admin" })
        })
    },
    responses: createApiResponse(
        z.object({ hasRole: z.boolean() }),
        "Success"
    )
});

DtUserRoleRouter.get(
    "/user/:userId/has/:roleName",
    UserRole_Controller.hasRole
);

// ================== GET ALL USER ROLES ==================
DtUserRoleRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-role",
    tags: ["DtUserRole"],
    summary: "Get all user roles",
    request: {
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "10" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserRoleDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserRoleRouter.get(
    "/",
    UserRole_Controller.findAll
);

// ================== CREATE USER ROLE ==================
DtUserRoleRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user-role",
    tags: ["DtUserRole"],
    summary: "Create a new user role",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtUserRoleSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserRoleDtoSchema, "User role created successfully")
});

DtUserRoleRouter.post(
    "/",
    validateRequest(CreateDtUserRoleSchema),
    UserRole_Controller.create
);

// ================== UPDATE USER ROLE ==================
DtUserRoleRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user-role/{id}",
    tags: ["DtUserRole"],
    summary: "Update an existing user role",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Role ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateDtUserRoleSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserRoleDtoSchema, "User role updated successfully")
});

DtUserRoleRouter.put(
    "/:id",
    validateRequest(UpdateDtUserRoleSchema),
    UserRole_Controller.update
);

// ================== SET USER ROLE ACTIVE STATUS ==================
DtUserRoleRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user-role/{id}/active",
    tags: ["DtUserRole"],
    summary: "Activate or deactivate a user role",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Role ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        isActive: z.boolean()
                    })
                }
            }
        }
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User role status updated successfully"
    )
});

DtUserRoleRouter.put(
    "/:id/active",
    validateRequest(z.object({ isActive: z.boolean() })),
    UserRole_Controller.setActive
);

// ================== DELETE USER ROLE ==================
DtUserRoleRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-role/{id}",
    tags: ["DtUserRole"],
    summary: "Delete a user role",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Role ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User role deleted successfully"
    )
});

DtUserRoleRouter.delete(
    "/:id",
    UserRole_Controller.delete
);

// ================== DELETE ALL ROLES FOR A USER ==================
DtUserRoleRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-role/user/{userId}",
    tags: ["DtUserRole"],
    summary: "Delete all roles for a user",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User roles deleted successfully"
    )
});

DtUserRoleRouter.delete(
    "/user/:userId",
    UserRole_Controller.deleteByUserId
);

export default DtUserRoleRouter;
