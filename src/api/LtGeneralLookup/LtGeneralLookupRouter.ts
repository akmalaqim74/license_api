import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { generalLookupController } from "./LtGeneralLookupController";
import { LtGeneralLookupDtoSchema, CreateLtGeneralLookupSchema } from "./LtGeneralLookupModel";

export const generalLookupRegistry = new OpenAPIRegistry();
export const generalLookupRouter: Router = express.Router();

generalLookupRegistry.register("LtGeneralLookup", LtGeneralLookupDtoSchema);

generalLookupRegistry.registerPath({
    method: "get",
    path: "/api/v1/general-lookups",
    tags: ["GeneralLookup"],
    responses: createApiResponse(z.array(LtGeneralLookupDtoSchema), "Success"),
});

generalLookupRegistry.registerPath({
    method: "get",
    path: "/api/v1/general-lookups/{id}",
    tags: ["GeneralLookup"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtGeneralLookupDtoSchema, "Success"),
});

generalLookupRegistry.registerPath({
    method: "get",
    path: "/api/v1/general-lookups/category/{category}",
    tags: ["GeneralLookup"],
    request: {
        params: z.object({
            category: z.string(),
        }),
    },
    responses: createApiResponse(z.array(LtGeneralLookupDtoSchema), "Success"),
});

generalLookupRegistry.registerPath({
    method: "post",
    path: "/api/v1/general-lookups",
    tags: ["GeneralLookup"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateLtGeneralLookupSchema,
                },
            },
        },
    },
    responses: createApiResponse(LtGeneralLookupDtoSchema, "Success"),
});

generalLookupRegistry.registerPath({
    method: "put",
    path: "/api/v1/general-lookups/{id}",
    tags: ["GeneralLookup"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateLtGeneralLookupSchema,
                },
            },
        },
    },
    responses: createApiResponse(LtGeneralLookupDtoSchema, "Success"),
});

generalLookupRegistry.registerPath({
    method: "delete",
    path: "/api/v1/general-lookups/{id}",
    tags: ["GeneralLookup"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

generalLookupRouter.get("/", generalLookupController.findAll);
generalLookupRouter.get("/:id", generalLookupController.findById);
generalLookupRouter.get("/category/:category", generalLookupController.findByCategory);
generalLookupRouter.post("/", validateRequest(CreateLtGeneralLookupSchema), generalLookupController.create);
generalLookupRouter.put("/:id", validateRequest(CreateLtGeneralLookupSchema), generalLookupController.update);
generalLookupRouter.delete("/:id", generalLookupController.delete);