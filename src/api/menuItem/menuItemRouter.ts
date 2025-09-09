import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CreateMenuItemInputSchema,
  CreateMenuItemSchema,
  DeleteMenuItemSchema,
  GetBranchMenuItemsSchema,
  GetMenuItemSchema,
  MenuItemSchema,
  SearchMenuItemsSchema,
  UpdateMenuItemInputSchema,
  UpdateMenuItemSchema,
  CreateBranchMenuItemSchema,
  UpdateBranchMenuItemSchema
} from "@/api/menuItem/menuItemModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { menuItemController } from "./menuItemController";

export const menuItemRegistry = new OpenAPIRegistry();
export const menuItemRouter: Router = express.Router();

// Register schemas
menuItemRegistry.register("MenuItem", MenuItemSchema);

// GET /menu-items - Get all menu items
menuItemRegistry.registerPath({
  method: "get",
  path: "/api/v1/menu-items",
  tags: ["Menu Item"],
  request: {
    query: z.object({
      limit: z.string().optional(),
      offset: z.string().optional(),
    }),
  },
  responses: createApiResponse(z.array(MenuItemSchema), "Success"),
});

menuItemRouter.get("/", menuItemController.getMenuItems);

// GET /menu-items/search - Search menu items
menuItemRegistry.registerPath({
  method: "get",
  path: "/api/v1/menu-items/search",
  tags: ["Menu Item"],
  request: {
    query: SearchMenuItemsSchema.shape.query,
  },
  responses: createApiResponse(z.array(MenuItemSchema), "Success"),
});

menuItemRouter.get("/search", validateRequest(SearchMenuItemsSchema), menuItemController.searchMenuItems);

// GET /menu-items/branch/:branchGuid - Get menu items for a specific branch
menuItemRegistry.registerPath({
  method: "get",
  path: "/api/v1/menu-items/branch/{branchGuid}",
  tags: ["Menu Item"],
  request: {
    params: GetBranchMenuItemsSchema.shape.params,
    query: GetBranchMenuItemsSchema.shape.query,
  },
  responses: createApiResponse(z.array(MenuItemSchema), "Success"),
});

menuItemRouter.get("/branch/:branchGuid", validateRequest(GetBranchMenuItemsSchema), menuItemController.getBranchMenuItems);

// GET /menu-items/:guid - Get menu item by GUID
menuItemRegistry.registerPath({
  method: "get",
  path: "/api/v1/menu-items/{guid}",
  tags: ["Menu Item"],
  request: { params: GetMenuItemSchema.shape.params },
  responses: createApiResponse(MenuItemSchema, "Success"),
});

menuItemRouter.get("/:guid", validateRequest(GetMenuItemSchema), menuItemController.getMenuItem);

// POST /menu-items - Create new menu item
menuItemRegistry.registerPath({
  method: "post",
  path: "/api/v1/menu-items",
  tags: ["Menu Item"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateMenuItemInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "Menu item created successfully", 201),
});

menuItemRouter.post("/", validateRequest(CreateMenuItemSchema), menuItemController.createMenuItem);

// PUT /menu-items/:guid - Update menu item
menuItemRegistry.registerPath({
  method: "put",
  path: "/api/v1/menu-items/{guid}",
  tags: ["Menu Item"],
  request: {
    params: UpdateMenuItemSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateMenuItemInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Menu item updated successfully"),
});

menuItemRouter.put("/:guid", validateRequest(UpdateMenuItemSchema), menuItemController.updateMenuItem);

// DELETE /menu-items/:guid - Delete menu item
menuItemRegistry.registerPath({
  method: "delete",
  path: "/api/v1/menu-items/{guid}",
  tags: ["Menu Item"],
  request: { params: DeleteMenuItemSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Menu item deleted successfully"),
});

menuItemRouter.delete("/:guid", validateRequest(DeleteMenuItemSchema), menuItemController.deleteMenuItem);

// POST /menu-items/:guid/branches/:branchGuid - Create or update branch-specific menu item data
menuItemRegistry.registerPath({
  method: "post",
  path: "/api/v1/menu-items/{guid}/branches/{branchGuid}",
  tags: ["Menu Item"],
  request: {
    params: CreateBranchMenuItemSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: CreateBranchMenuItemSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Branch menu item updated successfully"),
});

menuItemRouter.post("/:guid/branches/:branchGuid", validateRequest(CreateBranchMenuItemSchema), menuItemController.createOrUpdateBranchMenuItem);

// PUT /menu-items/:guid/branches/:branchGuid - Update branch-specific menu item data
menuItemRegistry.registerPath({
  method: "put",
  path: "/api/v1/menu-items/{guid}/branches/{branchGuid}",
  tags: ["Menu Item"],
  request: {
    params: UpdateBranchMenuItemSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateBranchMenuItemSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Branch menu item updated successfully"),
});

menuItemRouter.put("/:guid/branches/:branchGuid", validateRequest(UpdateBranchMenuItemSchema), menuItemController.createOrUpdateBranchMenuItem);