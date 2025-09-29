import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { menuPromoController } from "./DtMenuPromoController";
import { DtMenuPromoDtoSchema } from "./DtMenuPromoModel";

export const menuPromoRegistry = new OpenAPIRegistry();
export const menuPromoRouter: Router = express.Router();

menuPromoRegistry.register("DtMenuPromo", DtMenuPromoDtoSchema);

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

menuPromoRouter.get("/:id", menuPromoController.findById);