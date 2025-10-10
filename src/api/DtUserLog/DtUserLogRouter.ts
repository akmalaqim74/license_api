// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
extendZodWithOpenApi(z);
import { z } from "zod";

// ================== CLASS IMPORTS ==================
import { CreateDtUserLogSchema, DtUserLogDto, DtUserLogDtoSchema } from "./DtUserLogModel";
import { UserLog_Controller } from "./DtUserLogController";

// Initialize OpenAPI Registry and Express Router
export const DtUserLogRegistry = new OpenAPIRegistry();
export const DtUserLogRouter: Router = express.Router();

// ================== OPENAPI COMPONENTS ==================
DtUserLogRegistry.register("DtUserLog", DtUserLogDtoSchema);

// ================== GET USER LOG BY ID ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/{id}",
    tags: ["DtUserLog"],
    summary: "Get user log by ID",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "User Log ID", example: "1" })
        })
    },
    responses: createApiResponse(DtUserLogDtoSchema, "Success")
});

DtUserLogRouter.get(
    "/:id",
    UserLog_Controller.findById
);

// ================== GET LOGS BY USER ID ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/user/{userId}",
    tags: ["DtUserLog"],
    summary: "Get all logs for a user",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        }),
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "50" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserLogDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserLogRouter.get(
    "/user/:userId",
    UserLog_Controller.findByUserId
);

// ================== GET LOGS BY ACTION ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/action/{action}",
    tags: ["DtUserLog"],
    summary: "Get all logs for a specific action",
    request: {
        params: z.object({
            action: z.string().openapi({ description: "Action name", example: "login" })
        }),
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "50" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserLogDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserLogRouter.get(
    "/action/:action",
    UserLog_Controller.findByAction
);

// ================== GET LOGS BY USER AND ACTION ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/user/{userId}/action/{action}",
    tags: ["DtUserLog"],
    summary: "Get logs for a user by specific action",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" }),
            action: z.string().openapi({ description: "Action name", example: "login" })
        }),
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "50" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserLogDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserLogRouter.get(
    "/user/:userId/action/:action",
    UserLog_Controller.findByUserIdAndAction
);

// ================== GET RECENT LOGS ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/recent",
    tags: ["DtUserLog"],
    summary: "Get recent user logs",
    request: {
        query: z.object({
            limit: z.string().optional().openapi({ description: "Number of logs to retrieve", example: "100" })
        })
    },
    responses: createApiResponse(z.array(DtUserLogDtoSchema), "Success")
});

DtUserLogRouter.get(
    "/recent",
    UserLog_Controller.findRecent
);

// ================== GET LOGS BY DATE RANGE ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log/date-range",
    tags: ["DtUserLog"],
    summary: "Get logs within a date range",
    request: {
        query: z.object({
            startDate: z.string().openapi({ description: "Start date (ISO format)", example: "2024-01-01T00:00:00Z" }),
            endDate: z.string().openapi({ description: "End date (ISO format)", example: "2024-12-31T23:59:59Z" }),
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "50" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserLogDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserLogRouter.get(
    "/date-range",
    UserLog_Controller.findByDateRange
);

// ================== GET ALL USER LOGS ==================
DtUserLogRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-user-log",
    tags: ["DtUserLog"],
    summary: "Get all user logs",
    request: {
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "50" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtUserLogDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtUserLogRouter.get(
    "/",
    UserLog_Controller.findAll
);

// ================== CREATE USER LOG ==================
DtUserLogRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user-log",
    tags: ["DtUserLog"],
    summary: "Create a new user log",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtUserLogSchema
                }
            }
        }
    },
    responses: createApiResponse(DtUserLogDtoSchema, "User log created successfully")
});

DtUserLogRouter.post(
    "/",
    validateRequest(CreateDtUserLogSchema),
    UserLog_Controller.create
);

// ================== LOG ACTION ==================
DtUserLogRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-user-log/log-action",
    tags: ["DtUserLog"],
    summary: "Log a user action",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        userId: z.number().optional(),
                        action: z.string(),
                        ipAddress: z.string().optional(),
                        userAgent: z.string().optional(),
                        metadata: z.record(z.any()).optional()
                    })
                }
            }
        }
    },
    responses: createApiResponse(DtUserLogDtoSchema, "Action logged successfully")
});

DtUserLogRouter.post(
    "/log-action",
    validateRequest(z.object({
        userId: z.number().optional(),
        action: z.string(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
        metadata: z.record(z.any()).optional()
    })),
    UserLog_Controller.logAction
);

// ================== DELETE OLD LOGS ==================
DtUserLogRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-log/cleanup/{days}",
    tags: ["DtUserLog"],
    summary: "Delete logs older than specified days",
    request: {
        params: z.object({
            days: z.string().openapi({ description: "Number of days", example: "90" })
        })
    },
    responses: createApiResponse(
        z.object({ deletedCount: z.number() }),
        "Old logs deleted successfully"
    )
});

DtUserLogRouter.delete(
    "/cleanup/:days",
    UserLog_Controller.deleteOlderThan
);

// ================== DELETE LOGS BY USER ID ==================
DtUserLogRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-user-log/user/{userId}",
    tags: ["DtUserLog"],
    summary: "Delete all logs for a user",
    request: {
        params: z.object({
            userId: z.string().openapi({ description: "User ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "User logs deleted successfully"
    )
});

DtUserLogRouter.delete(
    "/user/:userId",
    UserLog_Controller.deleteByUserId
);

export default DtUserLogRouter;
