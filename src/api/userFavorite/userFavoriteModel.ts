import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Base schema for user favorite data aligned with dt_user_favorite table
const UserFavoriteBaseSchema = z.object({
  userGuid: z.string().uuid("Invalid user ID format"),
  menuItemGuid: z.string().uuid("Invalid menu item ID format"),
});

// Complete User Favorite schema with all fields
export const UserFavoriteSchema = UserFavoriteBaseSchema.extend({
  guid: z.string().uuid("Invalid favorite ID format"),
  createdAt: z.date().describe("Creation timestamp"),
  isDeleted: z.boolean().default(false),
});

// User favorite with menu item details
export const UserFavoriteWithDetailsSchema = UserFavoriteSchema.extend({
  menuItem: z.object({
    guid: z.string().uuid(),
    name: z.string(),
    slug: z.string(),
    description: z.string().nullable(),
    price: z.number(),
    images: z.array(z.string()),
    isAvailable: z.boolean(),
    isPopular: z.boolean(),
    isNew: z.boolean(),
    preparationTime: z.number(),
    calories: z.number().nullable(),
    spiceLevel: z.number(),
    dietaryTags: z.array(z.string()),
    menuCategory: z.object({
      id: z.number(),
      name: z.string(),
      slug: z.string(),
    }).optional(),
  }).optional(),
});

export type UserFavorite = z.infer<typeof UserFavoriteSchema>;
export type UserFavoriteWithDetails = z.infer<typeof UserFavoriteWithDetailsSchema>;

// Input validation for GET /users/:userGuid/favorites endpoint
export const GetUserFavoritesSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  query: z.object({
    categoryId: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional(),
    branchGuid: z.string().uuid().optional(),
    availableOnly: z.string().transform(val => val === 'true').optional().default("true"),
    includeMenuItemDetails: z.string().transform(val => val === 'true').optional().default("true"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("50"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
    sortBy: z.enum(["createdAt", "menuItemName", "price"]).optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  }),
});

// Input validation for GET /users/:userGuid/favorites/:menuItemGuid endpoint
export const GetUserFavoriteSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    menuItemGuid: z.string().uuid("Invalid menu item ID format")
  }),
});

// Input validation for POST /users/:userGuid/favorites endpoint
export const CreateUserFavoriteSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    menuItemGuid: z.string().uuid("Invalid menu item ID format"),
  }),
});

// Input validation for DELETE /users/:userGuid/favorites/:menuItemGuid endpoint
export const DeleteUserFavoriteSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    menuItemGuid: z.string().uuid("Invalid menu item ID format")
  }),
});

// Input validation for POST /users/:userGuid/favorites/toggle endpoint
export const ToggleUserFavoriteSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    menuItemGuid: z.string().uuid("Invalid menu item ID format"),
  }),
});

// Input validation for POST /users/:userGuid/favorites/bulk endpoint
export const BulkManageFavoritesSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  body: z.object({
    action: z.enum(["add", "remove"]),
    menuItemGuids: z.array(z.string().uuid("Invalid menu item ID format")).min(1, "At least one menu item is required"),
  }),
});

// Response schema for favorite operations
export const FavoriteActionResponseSchema = z.object({
  success: z.boolean(),
  action: z.enum(["added", "removed", "toggled"]),
  menuItemGuid: z.string().uuid(),
  isFavorite: z.boolean(),
});

// Bulk response schema
export const BulkFavoriteResponseSchema = z.object({
  success: z.boolean(),
  action: z.enum(["add", "remove"]),
  processed: z.array(z.object({
    menuItemGuid: z.string().uuid(),
    success: z.boolean(),
    error: z.string().optional(),
  })),
  totalRequested: z.number(),
  totalProcessed: z.number(),
  totalSuccessful: z.number(),
  totalFailed: z.number(),
});

export type FavoriteActionResponse = z.infer<typeof FavoriteActionResponseSchema>;
export type BulkFavoriteResponse = z.infer<typeof BulkFavoriteResponseSchema>;