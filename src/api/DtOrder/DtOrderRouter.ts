import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { orderController } from "./DtOrderController";
import { DtOrderDtoSchema } from "./DtOrderModel";

export const orderRegistry = new OpenAPIRegistry();
export const orderRouter: Router = express.Router();

orderRegistry.register("DtOrder", DtOrderDtoSchema);

orderRegistry.registerPath({
    method: "get",
    path: "/order/{id}",
    tags: ["Order"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtOrderDtoSchema, "Success"),
});

orderRouter.get("/:id", orderController.findById);