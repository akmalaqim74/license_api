import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { branchHourController } from "./DtBranchHourController";
import { DtBranchHourDtoSchema } from "./DtBranchHourModel";

export const branchHourRegistry = new OpenAPIRegistry();
export const branchHourRouter: Router = express.Router();

branchHourRegistry.register("DtBranchHour", DtBranchHourDtoSchema);

branchHourRegistry.registerPath({
    method: "get",
    path: "/branchHour/{id}",
    tags: ["BranchHour"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtBranchHourDtoSchema, "Success"),
});

branchHourRouter.get("/:id", branchHourController.findById);