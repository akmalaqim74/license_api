import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { paymentTransactionController } from "./DtPaymentTransactionController";
import { DtPaymentTransactionDtoSchema, CreateDtPaymentTransactionSchema } from "./DtPaymentTransactionModel";

export const paymentTransactionRegistry = new OpenAPIRegistry();
export const paymentTransactionRouter: Router = express.Router();

paymentTransactionRegistry.register("DtPaymentTransaction", DtPaymentTransactionDtoSchema);

paymentTransactionRegistry.registerPath({
    method: "get",
    path: "/paymentTransaction",
    tags: ["PaymentTransaction"],
    responses: createApiResponse(z.array(DtPaymentTransactionDtoSchema), "Success"),
});

paymentTransactionRegistry.registerPath({
    method: "get",
    path: "/paymentTransaction/{id}",
    tags: ["PaymentTransaction"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtPaymentTransactionDtoSchema, "Success"),
});

paymentTransactionRegistry.registerPath({
    method: "get",
    path: "/paymentTransaction/status/{statusId}",
    tags: ["PaymentTransaction"],
    request: {
        params: z.object({
            statusId: z.string(),
        }),
    },
    responses: createApiResponse(z.array(DtPaymentTransactionDtoSchema), "Success"),
});

paymentTransactionRegistry.registerPath({
    method: "post",
    path: "/paymentTransaction",
    tags: ["PaymentTransaction"],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: CreateDtPaymentTransactionSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtPaymentTransactionDtoSchema, "Success"),
});

paymentTransactionRegistry.registerPath({
    method: "put",
    path: "/paymentTransaction/{id}",
    tags: ["PaymentTransaction"],
    request: {
        params: z.object({
            id: z.string(),
        }),
        body: {
            content: {
                "application/json": {
                    schema: CreateDtPaymentTransactionSchema,
                },
            },
        },
    },
    responses: createApiResponse(DtPaymentTransactionDtoSchema, "Success"),
});

paymentTransactionRegistry.registerPath({
    method: "delete",
    path: "/paymentTransaction/{id}",
    tags: ["PaymentTransaction"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(z.boolean(), "Success"),
});

paymentTransactionRouter.get("/", paymentTransactionController.findAll);
paymentTransactionRouter.get("/:id", paymentTransactionController.findById);
paymentTransactionRouter.get("/status/:statusId", paymentTransactionController.findByStatus);
paymentTransactionRouter.post("/", validateRequest(CreateDtPaymentTransactionSchema), paymentTransactionController.create);
paymentTransactionRouter.put("/:id", validateRequest(CreateDtPaymentTransactionSchema), paymentTransactionController.update);
paymentTransactionRouter.delete("/:id", paymentTransactionController.delete);