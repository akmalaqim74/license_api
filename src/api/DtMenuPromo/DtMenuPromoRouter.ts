import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { menuPromoController } from "./DtMenuPromoController";
import { DtMenuPromoDtoSchema, CreateDtMenuPromoSchema } from "./DtMenuPromoModel";

export const menuPromoRegistry = new OpenAPIRegistry();
export const menuPromoRouter: Router = express.Router();

menuPromoRegistry.register("DtMenuPromo", DtMenuPromoDtoSchema);

menuPromoRegistry.registerPath({
    method: "get",
    path: "/menuPromo",
    tags: ["MenuPromo"],
    responses: createApiResponse(z.array(DtMenuPromoDtoSchema), "Success"),
});

menuPromoRegistry.registerPath({
    method: "get",
    path: "/menuPromo/{id}",
    tags: ["MenuPromo"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtMenuPromoDtoSchema, "Success"),
});

menuPromoRegistry.registerPath({
    method: "get",
    path: "/menuPromo/status/{status}",
    tags: ["MenuPromo"],
    request: {
        params: z.object({
            status: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtMenuPromoDtoSchema), "Success"),
});

menuPromoRegistry.registerPath({
    method: "get",
    path: "/menuPromo/branchMenu/{branchMenuId}",
    tags: ["MenuPromo"],
    request: {
        params: z.object({
            branchMenuId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtMenuPromoDtoSchema), "Success"),
});

menuPromoRegistry.registerPath({
    method: "post",
    path: "/menuPromo",
    tags: ["MenuPromo"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtMenuPromoSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtMenuPromoDtoSchema, "Success"),
});

menuPromoRegistry.registerPath({
    method: "put",
    path: "/menuPromo/{id}",
    tags: ["MenuPromo"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtMenuPromoSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtMenuPromoDtoSchema, "Success"),
});

menuPromoRegistry.registerPath({
    method: "delete",
    path: "/menuPromo/{id}",
    tags: ["MenuPromo"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

menuPromoRouter.get("/", menuPromoController.findAll);
menuPromoRouter.get("/:id", menuPromoController.findById);
menuPromoRouter.get("/status/:status", menuPromoController.findByStatus);
menuPromoRouter.get("/branchMenu/:branchMenuId", menuPromoController.findByBranchMenuId);
menuPromoRouter.post("/", validateRequest(CreateDtMenuPromoSchema), menuPromoController.create);
menuPromoRouter.put("/:id", validateRequest(CreateDtMenuPromoSchema), menuPromoController.update);
menuPromoRouter.delete("/:id", menuPromoController.delete);