import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { generalLookupController } from "./LtGeneralLookupController";
import { LtGeneralLookupDtoSchema } from "./LtGeneralLookupModel";

export const generalLookupRegistry = new OpenAPIRegistry();
export const generalLookupRouter: Router = express.Router();

generalLookupRegistry.register("LtGeneralLookup", LtGeneralLookupDtoSchema);

generalLookupRegistry.registerPath({
    method: "get",
    path: "/generalLookup/{id}",
    tags: ["GeneralLookup"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(LtGeneralLookupDtoSchema, "Success"),
});

generalLookupRouter.get("/:id", generalLookupController.findById);