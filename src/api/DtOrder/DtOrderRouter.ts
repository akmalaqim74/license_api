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
    path: "/api/v1/dt-orders",
    tags: ["Order"],
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

orderRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-orders/{id}",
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
    path: "/api/v1/dt-orders/status/{statusId}",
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
    path: "/api/v1/dt-orders/branch/{branchId}",
    tags: ["Order"],
    request: {
        params: z.object({
            branchId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

orderRegistry.registerPath({
    method: "get",
    path: "/api/v1/dt-orders/user/{userGuid}",
    tags: ["Order"],
    request: {
        params: z.object({
            userGuid: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtOrderDtoSchema), "Success"),
});

orderRegistry.registerPath({
    method: "post",
    path: "/api/v1/dt-orders",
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
    path: "/api/v1/dt-orders/{id}",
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
    path: "/api/v1/dt-orders/{id}",
    tags: ["Order"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

orderRouter.get("/", orderController.findAll);
orderRouter.get("/status/:statusId", orderController.findByStatus);
orderRouter.get("/branch/:branchId", orderController.findByBranchId);
orderRouter.get("/user/:userGuid", orderController.findByUserGuid);
orderRouter.get("/:id", orderController.findById);
orderRouter.post("/", validateRequest(CreateDtOrderSchema), orderController.create);
orderRouter.put("/:id", validateRequest(CreateDtOrderSchema), orderController.update);
orderRouter.delete("/:id", orderController.delete);