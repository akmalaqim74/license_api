import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  BranchSchema,
  BranchWithDistanceSchema,
  CreateBranchInputSchema,
  CreateBranchSchema,
  DeleteBranchSchema,
  GetBranchSchema,
  GetNearbyBranchesSchema,
  SearchBranchesSchema,
  UpdateBranchInputSchema,
  UpdateBranchSchema
} from "@/api/branch/branchModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { branchController } from "./branchController";

export const branchRegistry = new OpenAPIRegistry();
export const branchRouter: Router = express.Router();

// Register schemas
branchRegistry.register("Branch", BranchSchema);
branchRegistry.register("BranchWithDistance", BranchWithDistanceSchema);

// GET /branches - Get all branches
branchRegistry.registerPath({
  method: "get",
  path: "/api/v1/branches",
  tags: ["Branch"],
  request: {
    query: z.object({
      limit: z.string().optional(),
      offset: z.string().optional(),
    }),
  },
  responses: createApiResponse(z.array(BranchSchema), "Success"),
});

branchRouter.get("/", branchController.getBranches);

// GET /branches/nearby - Get nearby branches
branchRegistry.registerPath({
  method: "get",
  path: "/api/v1/branches/nearby",
  tags: ["Branch"],
  request: {
    query: GetNearbyBranchesSchema.shape.query,
  },
  responses: createApiResponse(z.array(BranchWithDistanceSchema), "Success"),
});

branchRouter.get("/nearby", validateRequest(GetNearbyBranchesSchema), branchController.getNearbyBranches);

// GET /branches/search - Search branches
branchRegistry.registerPath({
  method: "get",
  path: "/api/v1/branches/search",
  tags: ["Branch"],
  request: {
    query: SearchBranchesSchema.shape.query,
  },
  responses: createApiResponse(z.array(BranchSchema), "Success"),
});

branchRouter.get("/search", validateRequest(SearchBranchesSchema), branchController.searchBranches);

// GET /branches/:guid - Get branch by GUID
branchRegistry.registerPath({
  method: "get",
  path: "/api/v1/branches/{guid}",
  tags: ["Branch"],
  request: { params: GetBranchSchema.shape.params },
  responses: createApiResponse(BranchSchema, "Success"),
});

branchRouter.get("/:guid", validateRequest(GetBranchSchema), branchController.getBranch);

// POST /branches - Create new branch
branchRegistry.registerPath({
  method: "post",
  path: "/api/v1/branches",
  tags: ["Branch"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateBranchInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "Branch created successfully", 201),
});

branchRouter.post("/", validateRequest(CreateBranchSchema), branchController.createBranch);

// PUT /branches/:guid - Update branch
branchRegistry.registerPath({
  method: "put",
  path: "/api/v1/branches/{guid}",
  tags: ["Branch"],
  request: {
    params: UpdateBranchSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateBranchInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Branch updated successfully"),
});

branchRouter.put("/:guid", validateRequest(UpdateBranchSchema), branchController.updateBranch);

// DELETE /branches/:guid - Delete branch
branchRegistry.registerPath({
  method: "delete",
  path: "/api/v1/branches/{guid}",
  tags: ["Branch"],
  request: { params: DeleteBranchSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Branch deleted successfully"),
});

branchRouter.delete("/:guid", validateRequest(DeleteBranchSchema), branchController.deleteBranch);