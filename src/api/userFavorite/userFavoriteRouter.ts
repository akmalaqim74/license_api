import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  BulkFavoriteResponseSchema,
  BulkManageFavoritesSchema,
  CreateUserFavoriteSchema,
  DeleteUserFavoriteSchema,
  FavoriteActionResponseSchema,
  GetUserFavoriteSchema,
  GetUserFavoritesSchema,
  ToggleUserFavoriteSchema,
  UserFavoriteWithDetailsSchema,
} from "@/api/userFavorite/userFavoriteModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { userFavoriteController } from "./userFavoriteController";

export const userFavoriteRegistry = new OpenAPIRegistry();
export const userFavoriteRouter: Router = express.Router();

// Register schemas
userFavoriteRegistry.register("UserFavoriteWithDetails", UserFavoriteWithDetailsSchema);
userFavoriteRegistry.register("FavoriteActionResponse", FavoriteActionResponseSchema);
userFavoriteRegistry.register("BulkFavoriteResponse", BulkFavoriteResponseSchema);

// POST /users/:userGuid/favorites - Add item to favorites
userFavoriteRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{userGuid}/favorites",
  tags: ["User Favorites"],
  request: {
    params: CreateUserFavoriteSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: CreateUserFavoriteSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(FavoriteActionResponseSchema, "Item added to favorites successfully", 201),
});

userFavoriteRouter.post("/:userGuid/favorites", validateRequest(CreateUserFavoriteSchema), userFavoriteController.addFavorite);

// GET /users/:userGuid/favorites - Get all user favorites
userFavoriteRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/favorites",
  tags: ["User Favorites"],
  request: {
    params: GetUserFavoritesSchema.shape.params,
    query: GetUserFavoritesSchema.shape.query,
  },
  responses: createApiResponse(z.array(UserFavoriteWithDetailsSchema), "Success"),
});

userFavoriteRouter.get("/:userGuid/favorites", validateRequest(GetUserFavoritesSchema), userFavoriteController.getUserFavorites);

// GET /users/:userGuid/favorites/count - Get user favorites count
userFavoriteRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/favorites/count",
  tags: ["User Favorites"],
  request: {
    params: z.object({
      userGuid: z.string().uuid("Invalid user ID format"),
    }),
  },
  responses: createApiResponse(z.object({ count: z.number() }), "Success"),
});

userFavoriteRouter.get("/:userGuid/favorites/count", userFavoriteController.getUserFavoritesCount);

// GET /users/:userGuid/favorites/:menuItemGuid - Check favorite status
userFavoriteRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/favorites/{menuItemGuid}",
  tags: ["User Favorites"],
  request: {
    params: GetUserFavoriteSchema.shape.params,
  },
  responses: createApiResponse(z.object({ isFavorite: z.boolean() }), "Success"),
});

userFavoriteRouter.get("/:userGuid/favorites/:menuItemGuid", validateRequest(GetUserFavoriteSchema), userFavoriteController.checkFavoriteStatus);

// POST /users/:userGuid/favorites/toggle - Toggle favorite status
userFavoriteRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{userGuid}/favorites/toggle",
  tags: ["User Favorites"],
  request: {
    params: ToggleUserFavoriteSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: ToggleUserFavoriteSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(FavoriteActionResponseSchema, "Favorite status toggled successfully"),
});

userFavoriteRouter.post("/:userGuid/favorites/toggle", validateRequest(ToggleUserFavoriteSchema), userFavoriteController.toggleFavorite);

// POST /users/:userGuid/favorites/bulk - Bulk add/remove favorites
userFavoriteRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{userGuid}/favorites/bulk",
  tags: ["User Favorites"],
  request: {
    params: BulkManageFavoritesSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: BulkManageFavoritesSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(BulkFavoriteResponseSchema, "Bulk operation completed successfully"),
});

userFavoriteRouter.post("/:userGuid/favorites/bulk", validateRequest(BulkManageFavoritesSchema), userFavoriteController.bulkManageFavorites);

// DELETE /users/:userGuid/favorites/clear - Clear all favorites
userFavoriteRegistry.registerPath({
  method: "delete",
  path: "/api/v1/users/{userGuid}/favorites/clear",
  tags: ["User Favorites"],
  request: {
    params: z.object({
      userGuid: z.string().uuid("Invalid user ID format"),
    }),
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "All favorites cleared successfully"),
});

userFavoriteRouter.delete("/:userGuid/favorites/clear", userFavoriteController.clearAllFavorites);

// DELETE /users/:userGuid/favorites/:menuItemGuid - Remove from favorites
userFavoriteRegistry.registerPath({
  method: "delete",
  path: "/api/v1/users/{userGuid}/favorites/{menuItemGuid}",
  tags: ["User Favorites"],
  request: {
    params: DeleteUserFavoriteSchema.shape.params,
  },
  responses: createApiResponse(FavoriteActionResponseSchema, "Item removed from favorites successfully"),
});

userFavoriteRouter.delete("/:userGuid/favorites/:menuItemGuid", validateRequest(DeleteUserFavoriteSchema), userFavoriteController.removeFavorite);

// GET /favorites/popular - Get most favorited items (analytics endpoint)
userFavoriteRegistry.registerPath({
  method: "get",
  path: "/api/v1/favorites/popular",
  tags: ["User Favorites", "Analytics"],
  request: {
    query: z.object({
      branchGuid: z.string().uuid().optional(),
      categoryId: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional(),
      limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(50)).optional().default("10"),
      days: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(365)).optional().default("30"),
    }),
  },
  responses: createApiResponse(z.array(z.object({
    menuItemGuid: z.string().uuid(),
    favoriteCount: z.number(),
    menuItem: z.any().optional(),
  })), "Success"),
});

userFavoriteRouter.get("/favorites/popular", userFavoriteController.getMostFavoritedItems);