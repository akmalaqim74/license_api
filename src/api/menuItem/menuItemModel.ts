import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Customization option schema
const CustomizationOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  type: z.enum(["single", "multiple"]),
  required: z.boolean().default(false),
  maxSelections: z.number().min(1).optional(),
  options: z.array(z.object({
    id: z.string(),
    name: z.string(),
    price: z.number().min(0),
    available: z.boolean().default(true),
  })),
});

// Base schema for menu item data aligned with dt_menu_item table
const MenuItemBaseSchema = z.object({
  menuCategoryId: z.number().min(1, "Menu category is required"),
  name: z.string().min(1, "Menu item name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  ingredients: z.array(z.string()).optional().default([]),
  allergens: z.array(z.string()).optional().default([]),
  price: z.number().min(0, "Price must be non-negative"),
  costPrice: z.number().min(0).optional().nullable(),
  images: z.array(z.string().url()).optional().default([]),
  isAvailable: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  isNew: z.boolean().default(false),
  preparationTime: z.number().min(1).default(15),
  calories: z.number().min(0).optional().nullable(),
  spiceLevel: z.number().min(0).max(5).default(0),
  dietaryTags: z.array(z.string()).optional().default([]),
  customizationData: z.array(CustomizationOptionSchema).optional().default([]),
  sortOrder: z.number().default(0),
});

// Complete Menu Item schema with all fields
export const MenuItemSchema = MenuItemBaseSchema.extend({
  guid: z.string().uuid("Invalid menu item ID format"),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

// Menu item with branch-specific data
export const BranchMenuItemSchema = z.object({
  guid: z.string().uuid(),
  branchGuid: z.string().uuid(),
  menuItemGuid: z.string().uuid(),
  isAvailable: z.boolean().default(true),
  priceOverride: z.number().min(0).optional().nullable(),
  estimatedPrepTime: z.number().min(1).optional().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  isDeleted: z.boolean().default(false),
  menuItem: MenuItemSchema.optional(), // Populated when joining
});

export type MenuItem = z.infer<typeof MenuItemSchema>;
export type BranchMenuItem = z.infer<typeof BranchMenuItemSchema>;
export type CustomizationOption = z.infer<typeof CustomizationOptionSchema>;

// Input validation for GET /menu-items/:guid endpoint
export const GetMenuItemSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid menu item ID format")
  }),
});

// Input validation for GET /menu-items/branch/:branchGuid endpoint
export const GetBranchMenuItemsSchema = z.object({
  params: z.object({
    branchGuid: z.string().uuid("Invalid branch ID format")
  }),
  query: z.object({
    categoryId: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional(),
    search: z.string().min(1).optional(),
    isPopular: z.string().transform(val => val === 'true').optional(),
    isNew: z.string().transform(val => val === 'true').optional(),
    dietaryTags: z.string().optional(), // Comma-separated values
    maxPrice: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
    minPrice: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
    spiceLevel: z.string().transform(val => parseInt(val)).pipe(z.number().min(0).max(5)).optional(),
    sortBy: z.enum(["name", "price", "popularity", "preparationTime", "sortOrder"]).optional().default("sortOrder"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("50"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
    availableOnly: z.string().transform(val => val === 'true').optional().default("true"),
  }),
});

// Input validation for POST /menu-items endpoint
export const CreateMenuItemInputSchema = MenuItemBaseSchema;

export const CreateMenuItemSchema = z.object({
  body: CreateMenuItemInputSchema,
});

// Input validation for PUT /menu-items/:guid endpoint
export const UpdateMenuItemInputSchema = MenuItemBaseSchema.partial();

export const UpdateMenuItemSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid menu item ID format")
  }),
  body: UpdateMenuItemInputSchema,
});

// Input validation for DELETE /menu-items/:guid endpoint
export const DeleteMenuItemSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid menu item ID format")
  }),
});

// Input validation for POST /menu-items/:guid/branches/:branchGuid endpoint
export const CreateBranchMenuItemSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid menu item ID format"),
    branchGuid: z.string().uuid("Invalid branch ID format"),
  }),
  body: z.object({
    isAvailable: z.boolean().optional().default(true),
    priceOverride: z.number().min(0).optional().nullable(),
    estimatedPrepTime: z.number().min(1).optional().nullable(),
  }),
});

// Input validation for PUT /menu-items/:guid/branches/:branchGuid endpoint  
export const UpdateBranchMenuItemSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid menu item ID format"),
    branchGuid: z.string().uuid("Invalid branch ID format"),
  }),
  body: z.object({
    isAvailable: z.boolean().optional(),
    priceOverride: z.number().min(0).optional().nullable(),
    estimatedPrepTime: z.number().min(1).optional().nullable(),
  }),
});

// Search menu items schema
export const SearchMenuItemsSchema = z.object({
  query: z.object({
    search: z.string().min(1).optional(),
    categoryId: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional(),
    branchGuid: z.string().uuid().optional(),
    isPopular: z.string().transform(val => val === 'true').optional(),
    isNew: z.string().transform(val => val === 'true').optional(),
    dietaryTags: z.string().optional(),
    maxPrice: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
    minPrice: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
    spiceLevel: z.string().transform(val => parseInt(val)).pipe(z.number().min(0).max(5)).optional(),
    sortBy: z.enum(["name", "price", "popularity", "preparationTime", "sortOrder"]).optional().default("sortOrder"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("50"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
    availableOnly: z.string().transform(val => val === 'true').optional().default("true"),
  }),
});