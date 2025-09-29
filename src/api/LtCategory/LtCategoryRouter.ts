import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { categoryController } from "./LtCategoryController";
import { LtCategoryDtoSchema } from "./LtCategoryModel";

export const categoryRegistry = new OpenAPIRegistry();
export const categoryRouter: Router = express.Router();

categoryRegistry.register("LtCategory", LtCategoryDtoSchema);

categoryRegistry.registerPath({
    method: "get",
    path: "/category/{id}",
    tags: ["Category"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtCategoryDtoSchema, "Success"),
});

categoryRouter.get("/:id", categoryController.findById);