import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { branchMenuController } from "./DtBranchMenuController";
import { DtBranchMenuDtoSchema } from "./DtBranchMenuModel";

export const branchMenuRegistry = new OpenAPIRegistry();
export const branchMenuRouter: Router = express.Router();

branchMenuRegistry.register("DtBranchMenu", DtBranchMenuDtoSchema);

branchMenuRegistry.registerPath({
    method: "get",
    path: "/branchMenu/{id}",
    tags: ["BranchMenu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtBranchMenuDtoSchema, "Success"),
});

branchMenuRouter.get("/:id", branchMenuController.findById);