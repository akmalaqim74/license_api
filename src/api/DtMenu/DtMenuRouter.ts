import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { menuController } from "./DtMenuController";
import { DtMenuDtoSchema, CreateDtMenuSchema } from "./DtMenuModel";

export const menuRegistry = new OpenAPIRegistry();
export const menuRouter: Router = express.Router();

menuRegistry.register("DtMenu", DtMenuDtoSchema);

menuRegistry.registerPath({
    method: "get",
    path: "/api/v1/menus",
    tags: ["Menu"],
    responses: createApiResponse(z.array(DtMenuDtoSchema), "Success"),
});

menuRegistry.registerPath({
    method: "get",
    path: "/api/v1/menus/{id}",
    tags: ["Menu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtMenuDtoSchema, "Success"),
});

menuRegistry.registerPath({
    method: "get",
    path: "/api/v1/menus/category/{categoryId}",
    tags: ["Menu"],
    request: {
        params: z.object({
            categoryId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtMenuDtoSchema), "Success"),
});

menuRegistry.registerPath({
    method: "post",
    path: "/api/v1/menus",
    tags: ["Menu"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtMenuSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtMenuDtoSchema, "Success"),
});

menuRegistry.registerPath({
    method: "put",
    path: "/api/v1/menus/{id}",
    tags: ["Menu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtMenuSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtMenuDtoSchema, "Success"),
});

menuRegistry.registerPath({
    method: "delete",
    path: "/api/v1/menus/{id}",
    tags: ["Menu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

menuRouter.get("/", menuController.findAll);
menuRouter.get("/:id", menuController.findById);
menuRouter.get("/category/:categoryId", menuController.findByCategoryId);
menuRouter.post("/", validateRequest(CreateDtMenuSchema), menuController.create);
menuRouter.put("/:id", validateRequest(CreateDtMenuSchema), menuController.update);
menuRouter.delete("/:id", menuController.delete);