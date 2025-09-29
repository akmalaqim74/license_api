import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { branchHourController } from "./DtBranchHourController";
import { DtBranchHourDtoSchema, CreateDtBranchHourSchema } from "./DtBranchHourModel";

export const branchHourRegistry = new OpenAPIRegistry();
export const branchHourRouter: Router = express.Router();

branchHourRegistry.register("DtBranchHour", DtBranchHourDtoSchema);

branchHourRegistry.registerPath({
    method: "get",
    path: "/branchHour",
    tags: ["BranchHour"],
    responses: createApiResponse(z.array(DtBranchHourDtoSchema), "Success"),
});

branchHourRegistry.registerPath({
    method: "get",
    path: "/branchHour/{id}",
    tags: ["BranchHour"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtBranchHourDtoSchema, "Success"),
});

branchHourRegistry.registerPath({
    method: "get",
    path: "/branchHour/branch/{branchId}",
    tags: ["BranchHour"],
    request: {
        params: z.object({
            branchId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtBranchHourDtoSchema), "Success"),
});

branchHourRegistry.registerPath({
    method: "post",
    path: "/branchHour",
    tags: ["BranchHour"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtBranchHourSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtBranchHourDtoSchema, "Success"),
});

branchHourRegistry.registerPath({
    method: "put",
    path: "/branchHour/{id}",
    tags: ["BranchHour"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtBranchHourSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtBranchHourDtoSchema, "Success"),
});

branchHourRegistry.registerPath({
    method: "delete",
    path: "/branchHour/{id}",
    tags: ["BranchHour"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

branchHourRouter.get("/", branchHourController.findAll);
branchHourRouter.get("/:id", branchHourController.findById);
branchHourRouter.get("/branch/:branchId", branchHourController.findByBranchId);
branchHourRouter.post("/", validateRequest(CreateDtBranchHourSchema), branchHourController.create);
branchHourRouter.put("/:id", validateRequest(CreateDtBranchHourSchema), branchHourController.update);
branchHourRouter.delete("/:id", branchHourController.delete);