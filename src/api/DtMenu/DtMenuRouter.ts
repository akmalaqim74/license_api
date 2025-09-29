import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { menuController } from "./DtMenuController";
import { DtMenuDtoSchema } from "./DtMenuModel";

export const menuRegistry = new OpenAPIRegistry();
export const menuRouter: Router = express.Router();

menuRegistry.register("DtMenu", DtMenuDtoSchema);

menuRegistry.registerPath({
    method: "get",
    path: "/menu/{id}",
    tags: ["Menu"],
    request: {
        params: z.object({
            id: z.string(),
        }),
    },
    responses: createApiResponse(DtMenuDtoSchema, "Success"),
});

menuRouter.get("/:id", menuController.findById);