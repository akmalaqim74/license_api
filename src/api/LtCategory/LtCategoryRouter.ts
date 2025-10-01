import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { categoryController } from "./LtCategoryController";
import { LtCategoryDtoSchema, CreateLtCategorySchema } from "./LtCategoryModel";

export const categoryRegistry = new OpenAPIRegistry();
export const categoryRouter: Router = express.Router();

categoryRegistry.register("LtCategory", LtCategoryDtoSchema);

categoryRegistry.registerPath({
    method: "get",
    path: "/api/v1/categories",
    tags: ["Category"],
    responses: createApiResponse(z.array(LtCategoryDtoSchema), "Success"),
});

categoryRegistry.registerPath({
    method: "get",
    path: "/api/v1/categories/{id}",
    tags: ["Category"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtCategoryDtoSchema, "Success"),
});

categoryRegistry.registerPath({
    method: "post",
    path: "/api/v1/categories",
    tags: ["Category"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateLtCategorySchema,
                },
            },
        },
    },
    responses: createApiResponse(LtCategoryDtoSchema, "Success"),
});

categoryRegistry.registerPath({
    method: "put",
    path: "/api/v1/categories/{id}",
    tags: ["Category"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateLtCategorySchema,
                },
            },
        },
    },
    responses: createApiResponse(LtCategoryDtoSchema, "Success"),
});

categoryRegistry.registerPath({
    method: "delete",
    path: "/api/v1/categories/{id}",
    tags: ["Category"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

categoryRouter.get("/", categoryController.findAll);
categoryRouter.get("/:id", categoryController.findById);
categoryRouter.post("/", validateRequest(CreateLtCategorySchema), categoryController.create);
categoryRouter.put("/:id", validateRequest(CreateLtCategorySchema), categoryController.update);
categoryRouter.delete("/:id", categoryController.delete);