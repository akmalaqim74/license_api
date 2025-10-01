// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import multer from 'multer';

// ================== CLASS IMPORTS ==================
import { CreateDtBranchSchema, DtBranchDto, DtBranchDtoSchema, UpdateDtBranchSchema } from "./DtBranchModel";
import { Branch_Controller } from "./DtBranchController";


// Initialize OpenAPI Registry and Express Router
export const DtBranchRegistry = new OpenAPIRegistry();
export const DtBranchRouter: Router = express.Router();

// ================== OPENAPI COMPONENTS ==================
DtBranchRegistry.register("DtBranch", DtBranchDtoSchema);

// ================== GET BRANCH BY ID ==================
DtBranchRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-branch/{id}",
    tags: ["DtBranch"],
    summary: "Get branch by ID",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "Branch ID", example: "1" })
        })
    },
    responses: createApiResponse(DtBranchDtoSchema, "Success")
});

DtBranchRouter.get(
    "/:id",
    Branch_Controller.findById
);

// ================== GET ALL BRANCHES ==================
DtBranchRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-branch",
    tags: ["DtBranch"],
    summary: "Get all branches",
    request: {
        query: z.object({
            page: z.string().optional().openapi({ description: "Page number", example: "1" }),
            limit: z.string().optional().openapi({ description: "Items per page", example: "10" })
        })
    },
    responses: createApiResponse(
        z.object({
            data: z.array(DtBranchDtoSchema),
            total: z.number(),
            page: z.number(),
            limit: z.number()
        }),
        "Success"
    )
});

DtBranchRouter.get(
    "/",
    Branch_Controller.findAll
);

// ================== CREATE BRANCH ==================
DtBranchRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-branch",
    tags: ["DtBranch"],
    summary: "Create a new branch",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtBranchSchema
                }
            }
        }
    },
    responses: createApiResponse(DtBranchDtoSchema, "Branch created successfully")
});

DtBranchRouter.post(
    "/",
    validateRequest(CreateDtBranchSchema),
    Branch_Controller.create
);

// ================== UPDATE BRANCH ==================
DtBranchRegistry.registerPath({
    method: "put",
    path: "/api/v1/dt-branch/{id}",
    tags: ["DtBranch"],
    summary: "Update an existing branch",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "Branch ID", example: "1" })
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateDtBranchSchema
                }
            }
        }
    },
    responses: createApiResponse(DtBranchDtoSchema, "Branch updated successfully")
});

DtBranchRouter.put(
    "/:id",
    validateRequest(UpdateDtBranchSchema),
    Branch_Controller.update
);

// ================== DELETE BRANCH ==================
DtBranchRegistry.registerPath({
    method: "delete",
    path: "/api/v1/dt-branch/{id}",
    tags: ["DtBranch"],
    summary: "Delete a branch",
    request: {
        params: z.object({
            id: z.string().openapi({ description: "Branch ID", example: "1" })
        })
    },
    responses: createApiResponse(
        z.object({ message: z.string() }),
        "Branch deleted successfully"
    )
});

DtBranchRouter.delete(
    "/:id",
    Branch_Controller.delete
);

export default DtBranchRouter;