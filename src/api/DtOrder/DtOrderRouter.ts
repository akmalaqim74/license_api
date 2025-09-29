import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { orderController } from "./DtOrderController";
import { DtOrderDtoSchema, CreateDtOrderSchema } from "./DtOrderModel";

export const orderRegistry = new OpenAPIRegistry();
export const orderRouter: Router = express.Router();

orderRegistry.register("DtOrder", DtOrderDtoSchema);

orderRegistry.registerPath({
    method: "get",
    path: "/order",
    tags: ["Order"],
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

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

orderRegistry.registerPath({
    method: "get",
    path: "/order/status/{statusId}",
    tags: ["Order"],
    request: {
        params: z.object({
            statusId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

orderRegistry.registerPath({
    method: "get",
    path: "/order/branch/{branchId}",
    tags: ["Order"],
    request: {
        params: z.object({
            branchId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

orderRegistry.registerPath({
    method: "post",
    path: "/order",
    tags: ["Order"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtOrderSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtOrderDtoSchema, "Success"),
});

orderRegistry.registerPath({
    method: "put",
    path: "/order/{id}",
    tags: ["Order"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtOrderSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtOrderDtoSchema, "Success"),
});

orderRegistry.registerPath({
    method: "delete",
    path: "/order/{id}",
    tags: ["Order"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

orderRouter.get("/", orderController.findAll);
orderRouter.get("/:id", orderController.findById);
orderRouter.get("/status/:statusId", orderController.findByStatus);
orderRouter.get("/branch/:branchId", orderController.findByBranchId);
orderRouter.post("/", validateRequest(CreateDtOrderSchema), orderController.create);
orderRouter.put("/:id", validateRequest(CreateDtOrderSchema), orderController.update);
orderRouter.delete("/:id", orderController.delete);