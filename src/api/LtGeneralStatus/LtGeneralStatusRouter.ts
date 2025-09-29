import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { generalStatusController } from "./LtGeneralStatusController";
import { LtGeneralStatusDtoSchema } from "./LtGeneralStatusModel";

export const generalStatusRegistry = new OpenAPIRegistry();
export const generalStatusRouter: Router = express.Router();

generalStatusRegistry.register("LtGeneralStatus", LtGeneralStatusDtoSchema);

generalStatusRegistry.registerPath({
    method: "get",
    path: "/generalStatus/{id}",
    tags: ["GeneralStatus"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtGeneralStatusDtoSchema, "Success"),
});

generalStatusRouter.get("/:id", generalStatusController.findById);