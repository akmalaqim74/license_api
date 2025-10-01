import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { generalStatusController } from "./LtGeneralStatusController";
import { LtGeneralStatusDtoSchema, CreateLtGeneralStatusSchema } from "./LtGeneralStatusModel";

export const generalStatusRegistry = new OpenAPIRegistry();
export const generalStatusRouter: Router = express.Router();

generalStatusRegistry.register("LtGeneralStatus", LtGeneralStatusDtoSchema);

generalStatusRegistry.registerPath({
    method: "get",
    path: "/api/v1/general-statuses",
    tags: ["GeneralStatus"],
    responses: createApiResponse(z.array(LtGeneralStatusDtoSchema), "Success"),
});

generalStatusRegistry.registerPath({
    method: "get",
    path: "/api/v1/general-statuses/{id}",
    tags: ["GeneralStatus"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtGeneralStatusDtoSchema, "Success"),
});

generalStatusRegistry.registerPath({
    method: "post",
    path: "/api/v1/general-statuses",
    tags: ["GeneralStatus"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateLtGeneralStatusSchema,
                },
            },
        },
    },
    responses: createApiResponse(LtGeneralStatusDtoSchema, "Success"),
});

generalStatusRegistry.registerPath({
    method: "put",
    path: "/api/v1/general-statuses/{id}",
    tags: ["GeneralStatus"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateLtGeneralStatusSchema,
                },
            },
        },
    },
    responses: createApiResponse(LtGeneralStatusDtoSchema, "Success"),
});

generalStatusRegistry.registerPath({
    method: "delete",
    path: "/api/v1/general-statuses/{id}",
    tags: ["GeneralStatus"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

generalStatusRouter.get("/", generalStatusController.findAll);
generalStatusRouter.get("/:id", generalStatusController.findById);
generalStatusRouter.post("/", validateRequest(CreateLtGeneralStatusSchema), generalStatusController.create);
generalStatusRouter.put("/:id", validateRequest(CreateLtGeneralStatusSchema), generalStatusController.update);
generalStatusRouter.delete("/:id", generalStatusController.delete);