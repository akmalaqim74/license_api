import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { branchMenuController } from "./DtBranchMenuController";
import { DtBranchMenuDtoSchema, CreateDtBranchMenuSchema } from "./DtBranchMenuModel";

export const branchMenuRegistry = new OpenAPIRegistry();
export const branchMenuRouter: Router = express.Router();

branchMenuRegistry.register("DtBranchMenu", DtBranchMenuDtoSchema);

branchMenuRegistry.registerPath({
    method: "get",
    path: "/api/v1/branch-menus",
    tags: ["BranchMenu"],
    responses: createApiResponse(z.array(DtBranchMenuDtoSchema), "Success"),
});

branchMenuRegistry.registerPath({
    method: "get",
    path: "/api/v1/branch-menus/{id}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtBranchMenuDtoSchema, "Success"),
});

branchMenuRegistry.registerPath({
    method: "get",
    path: "/api/v1/branch-menus/status/{status}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            status: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtBranchMenuDtoSchema), "Success"),
});

branchMenuRegistry.registerPath({
    method: "get",
    path: "/api/v1/branch-menus/branch/{branchId}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            branchId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtBranchMenuDtoSchema), "Success"),
});

branchMenuRegistry.registerPath({
    method: "post",
    path: "/api/v1/branch-menus",
    tags: ["BranchMenu"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtBranchMenuSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtBranchMenuDtoSchema, "Success"),
});

branchMenuRegistry.registerPath({
    method: "put",
    path: "/api/v1/branch-menus/{id}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtBranchMenuSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtBranchMenuDtoSchema, "Success"),
});

branchMenuRegistry.registerPath({
    method: "delete",
    path: "/api/v1/branch-menus/{id}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

branchMenuRouter.get("/", branchMenuController.findAll);
branchMenuRouter.get("/:id", branchMenuController.findById);
branchMenuRouter.get("/status/:status", branchMenuController.findByStatus);
branchMenuRouter.get("/branch/:branchId", branchMenuController.findByBranchId);
branchMenuRouter.post("/", validateRequest(CreateDtBranchMenuSchema), branchMenuController.create);
branchMenuRouter.put("/:id", validateRequest(CreateDtBranchMenuSchema), branchMenuController.update);
branchMenuRouter.delete("/:id", branchMenuController.delete);