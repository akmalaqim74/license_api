import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { paymentTransactionController } from "./DtPaymentTransactionController";
import { DtPaymentTransactionDtoSchema } from "./DtPaymentTransactionModel";

export const paymentTransactionRegistry = new OpenAPIRegistry();
export const paymentTransactionRouter: Router = express.Router();

paymentTransactionRegistry.register("DtPaymentTransaction", DtPaymentTransactionDtoSchema);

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

paymentTransactionRouter.get("/:id", paymentTransactionController.findById);