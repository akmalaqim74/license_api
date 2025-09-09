import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CreateMenuCategoryInputSchema,
  CreateMenuCategorySchema,
  CreateStatusInputSchema,
  CreateStatusSchema,
  DeleteLookupSchema,
  GetMenuCategoriesSchema,
  GetStatusesSchema,
  MenuCategorySchema,
  StatusSchema,
  UpdateMenuCategoryInputSchema,
  UpdateMenuCategorySchema,
  UpdateStatusInputSchema,
  UpdateStatusSchema,
} from "@/api/lookup/lookupModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { lookupController } from "./lookupController";

export const lookupRegistry = new OpenAPIRegistry();
export const lookupRouter: Router = express.Router();

// Register schemas
lookupRegistry.register("Status", StatusSchema);
lookupRegistry.register("MenuCategory", MenuCategorySchema);

// GET /lookup/statuses - Get all statuses
lookupRegistry.registerPath({
  method: "get",
  path: "/api/v1/lookup/statuses",
  tags: ["Lookup"],
  request: {
    query: GetStatusesSchema.shape.query,
  },
  responses: createApiResponse(z.array(StatusSchema), "Success"),
});

lookupRouter.get("/statuses", validateRequest(GetStatusesSchema), lookupController.getStatuses);

// POST /lookup/statuses - Create new status
lookupRegistry.registerPath({
  method: "post",
  path: "/api/v1/lookup/statuses",
  tags: ["Lookup"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateStatusInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ id: z.number() }), "Status created successfully", 201),
});

lookupRouter.post("/statuses", validateRequest(CreateStatusSchema), lookupController.createStatus);

// GET /lookup/statuses/:id - Get status by ID
lookupRegistry.registerPath({
  method: "get",
  path: "/api/v1/lookup/statuses/{id}",
  tags: ["Lookup"],
  request: {
    params: z.object({
      id: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)),
    }),
  },
  responses: createApiResponse(StatusSchema, "Success"),
});

lookupRouter.get("/statuses/:id", lookupController.getStatusById);

// PUT /lookup/statuses/:id - Update status
lookupRegistry.registerPath({
  method: "put",
  path: "/api/v1/lookup/statuses/{id}",
  tags: ["Lookup"],
  request: {
    params: UpdateStatusSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateStatusInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Status updated successfully"),
});

lookupRouter.put("/statuses/:id", validateRequest(UpdateStatusSchema), lookupController.updateStatus);

// DELETE /lookup/statuses/:id - Delete status
lookupRegistry.registerPath({
  method: "delete",
  path: "/api/v1/lookup/statuses/{id}",
  tags: ["Lookup"],
  request: {
    params: DeleteLookupSchema.shape.params,
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Status deleted successfully"),
});

lookupRouter.delete("/statuses/:id", validateRequest(DeleteLookupSchema), lookupController.deleteStatus);

// GET /lookup/menu-categories - Get all menu categories
lookupRegistry.registerPath({
  method: "get",
  path: "/api/v1/lookup/menu-categories",
  tags: ["Lookup"],
  request: {
    query: GetMenuCategoriesSchema.shape.query,
  },
  responses: createApiResponse(z.array(MenuCategorySchema), "Success"),
});

lookupRouter.get("/menu-categories", validateRequest(GetMenuCategoriesSchema), lookupController.getMenuCategories);

// POST /lookup/menu-categories - Create new menu category
lookupRegistry.registerPath({
  method: "post",
  path: "/api/v1/lookup/menu-categories",
  tags: ["Lookup"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateMenuCategoryInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ id: z.number() }), "Menu category created successfully", 201),
});

lookupRouter.post("/menu-categories", validateRequest(CreateMenuCategorySchema), lookupController.createMenuCategory);

// GET /lookup/menu-categories/:id - Get menu category by ID
lookupRegistry.registerPath({
  method: "get",
  path: "/api/v1/lookup/menu-categories/{id}",
  tags: ["Lookup"],
  request: {
    params: z.object({
      id: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)),
    }),
  },
  responses: createApiResponse(MenuCategorySchema, "Success"),
});

lookupRouter.get("/menu-categories/:id", lookupController.getMenuCategoryById);

// GET /lookup/menu-categories/slug/:slug - Get menu category by slug
lookupRegistry.registerPath({
  method: "get",
  path: "/api/v1/lookup/menu-categories/slug/{slug}",
  tags: ["Lookup"],
  request: {
    params: z.object({
      slug: z.string().min(1),
    }),
  },
  responses: createApiResponse(MenuCategorySchema, "Success"),
});

lookupRouter.get("/menu-categories/slug/:slug", lookupController.getMenuCategoryBySlug);

// PUT /lookup/menu-categories/:id - Update menu category
lookupRegistry.registerPath({
  method: "put",
  path: "/api/v1/lookup/menu-categories/{id}",
  tags: ["Lookup"],
  request: {
    params: UpdateMenuCategorySchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateMenuCategoryInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Menu category updated successfully"),
});

lookupRouter.put("/menu-categories/:id", validateRequest(UpdateMenuCategorySchema), lookupController.updateMenuCategory);

// DELETE /lookup/menu-categories/:id - Delete menu category
lookupRegistry.registerPath({
  method: "delete",
  path: "/api/v1/lookup/menu-categories/{id}",
  tags: ["Lookup"],
  request: {
    params: DeleteLookupSchema.shape.params,
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Menu category deleted successfully"),
});

lookupRouter.delete("/menu-categories/:id", validateRequest(DeleteLookupSchema), lookupController.deleteMenuCategory);

// POST /lookup/seed-statuses - Seed common statuses (admin endpoint)
lookupRegistry.registerPath({
  method: "post",
  path: "/api/v1/lookup/seed-statuses",
  tags: ["Lookup", "Admin"],
  responses: createApiResponse(z.object({ success: z.boolean(), seeded: z.number() }), "Common statuses seeded successfully"),
});

lookupRouter.post("/seed-statuses", lookupController.seedCommonStatuses);