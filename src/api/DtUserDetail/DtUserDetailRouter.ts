// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
extendZodWithOpenApi(z);
import { z } from "zod";

// ================== CLASS IMPORTS ==================
import { CreateDtUserDetailSchema, DtUserDetailDto, DtUserDetailDtoSchema, UpdateDtUserDetailSchema } from "./DtUserDetailModel";
import { UserDetail_Controller } from "./DtUserDetailController";

// Initialize OpenAPI Registry and Express Router
export const DtUserDetailRegistry = new OpenAPIRegistry();
export const DtUserDetailRouter: Router = express.Router();

// ================== OPENAPI COMPONENTS ==================
DtUserDetailRegistry.register("DtUserDetail", DtUserDetailDtoSchema);

// ================== GET USER DETAIL BY ID ==================
DtUserDetailRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-detail/{id}",
    tags: ["DtUserDetail"],
    summary: "Get user detail by ID",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Detail ID", example: "1" })
        })
    },
    responses: createApiResponse(DtUserDetailDtoSchema, "Success")
});

DtUserDetailRouter.get(
    "/:id",
    UserDetail_Controller.findById
);

// ================== GET USER DETAIL BY USER ID ==================
DtUserDetailRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-detail/user/{userId}",
    tags: ["DtUserDetail"],
    summary: "Get user detail by user ID",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(DtUserDetailDtoSchema, "Success")
});

DtUserDetailRouter.get(
    "/user/:userId",
    UserDetail_Controller.findByUserId
);

// ================== GET ALL USER DETAILS ==================
DtUserDetailRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-detail",
    tags: ["DtUserDetail"],
    summary: "Get all user details",
    request: {
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "10" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserDetailDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserDetailRouter.get(
    "/",
    UserDetail_Controller.findAll
);

// ================== CREATE USER DETAIL ==================
DtUserDetailRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user-detail",
    tags: ["DtUserDetail"],
    summary: "Create a new user detail",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtUserDetailSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserDetailDtoSchema, "User detail created successfully")
});

DtUserDetailRouter.post(
    "/",
    validateRequest(CreateDtUserDetailSchema),
    UserDetail_Controller.create
);

// ================== UPDATE USER DETAIL ==================
DtUserDetailRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user-detail/{id}",
    tags: ["DtUserDetail"],
    summary: "Update an existing user detail",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Detail ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateDtUserDetailSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserDetailDtoSchema, "User detail updated successfully")
});

DtUserDetailRouter.put(
    "/:id",
    validateRequest(UpdateDtUserDetailSchema),
    UserDetail_Controller.update
);

// ================== UPDATE USER DETAIL BY USER ID ==================
DtUserDetailRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-user-detail/user/{userId}",
    tags: ["DtUserDetail"],
    summary: "Update user detail by user ID",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateDtUserDetailSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserDetailDtoSchema, "User detail updated successfully")
});

DtUserDetailRouter.put(
    "/user/:userId",
    validateRequest(UpdateDtUserDetailSchema),
    UserDetail_Controller.updateByUserId
);

// ================== DELETE USER DETAIL ==================
DtUserDetailRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-detail/{id}",
    tags: ["DtUserDetail"],
    summary: "Delete a user detail",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Detail ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User detail deleted successfully"
    )
});

DtUserDetailRouter.delete(
    "/:id",
    UserDetail_Controller.delete
);

// ================== DELETE USER DETAIL BY USER ID ==================
DtUserDetailRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-detail/user/{userId}",
    tags: ["DtUserDetail"],
    summary: "Delete user detail by user ID",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User detail deleted successfully"
    )
});

DtUserDetailRouter.delete(
    "/user/:userId",
    UserDetail_Controller.deleteByUserId
);

export default DtUserDetailRouter;
