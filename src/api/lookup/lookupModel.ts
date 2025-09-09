import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Status lookup table schema (lt_status)
export const StatusSchema = z.object({
  id: z.number(),
  category: z.string(), // 'order', 'reservation', 'user', 'table'
  code: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
});

// Menu Category lookup table schema (lt_menu_category)
export const MenuCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

export type Status = z.infer<typeof StatusSchema>;
export type MenuCategory = z.infer<typeof MenuCategorySchema>;

// Input validation for GET /lookup/statuses endpoint
export const GetStatusesSchema = z.object({
  query: z.object({
    category: z.string().optional(),
    isActive: z.string().transform(val => val === 'true').optional().default("true"),
  }),
});

// Input validation for GET /lookup/menu-categories endpoint
export const GetMenuCategoriesSchema = z.object({
  query: z.object({
    isActive: z.string().transform(val => val === 'true').optional().default("true"),
    isDeleted: z.string().transform(val => val === 'true').optional().default("false"),
  }),
});

// Input validation for POST /lookup/statuses endpoint
export const CreateStatusInputSchema = z.object({
  category: z.string().min(1, "Category is required"),
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

export const CreateStatusSchema = z.object({
  body: CreateStatusInputSchema,
});

// Input validation for POST /lookup/menu-categories endpoint
export const CreateMenuCategoryInputSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().url("Invalid URL").optional().nullable(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

export const CreateMenuCategorySchema = z.object({
  body: CreateMenuCategoryInputSchema,
});

// Input validation for PUT /lookup/statuses/:id endpoint
export const UpdateStatusInputSchema = CreateStatusInputSchema.partial();

export const UpdateStatusSchema = z.object({
  params: z.object({
    id: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)),
  }),
  body: UpdateStatusInputSchema,
});

// Input validation for PUT /lookup/menu-categories/:id endpoint
export const UpdateMenuCategoryInputSchema = CreateMenuCategoryInputSchema.partial();

export const UpdateMenuCategorySchema = z.object({
  params: z.object({
    id: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)),
  }),
  body: UpdateMenuCategoryInputSchema,
});

// Input validation for DELETE endpoints
export const DeleteLookupSchema = z.object({
  params: z.object({
    id: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)),
  }),
});

// Common status codes and categories for seeding
export const CommonStatusCategories = {
  ORDER: 'order',
  RESERVATION: 'reservation', 
  USER: 'user',
  TABLE: 'table',
} as const;

export const CommonOrderStatuses = [
  { category: 'order', code: 'pending', name: 'Pending', description: 'Order has been placed and is awaiting processing' },
  { category: 'order', code: 'confirmed', name: 'Confirmed', description: 'Order has been confirmed by the restaurant' },
  { category: 'order', code: 'preparing', name: 'Preparing', description: 'Order is being prepared' },
  { category: 'order', code: 'ready', name: 'Ready', description: 'Order is ready for pickup' },
  { category: 'order', code: 'completed', name: 'Completed', description: 'Order has been completed' },
  { category: 'order', code: 'cancelled', name: 'Cancelled', description: 'Order has been cancelled' },
] as const;

export const CommonReservationStatuses = [
  { category: 'reservation', code: 'pending', name: 'Pending', description: 'Reservation request is pending approval' },
  { category: 'reservation', code: 'confirmed', name: 'Confirmed', description: 'Reservation has been confirmed' },
  { category: 'reservation', code: 'checked_in', name: 'Checked In', description: 'Customer has checked in for the reservation' },
  { category: 'reservation', code: 'seated', name: 'Seated', description: 'Customer has been seated' },
  { category: 'reservation', code: 'completed', name: 'Completed', description: 'Reservation has been completed' },
  { category: 'reservation', code: 'cancelled', name: 'Cancelled', description: 'Reservation has been cancelled' },
  { category: 'reservation', code: 'no_show', name: 'No Show', description: 'Customer did not show up for the reservation' },
] as const;

export const CommonUserStatuses = [
  { category: 'user', code: 'active', name: 'Active', description: 'User account is active' },
  { category: 'user', code: 'inactive', name: 'Inactive', description: 'User account is inactive' },
  { category: 'user', code: 'suspended', name: 'Suspended', description: 'User account is suspended' },
  { category: 'user', code: 'banned', name: 'Banned', description: 'User account is banned' },
] as const;

export const CommonTableStatuses = [
  { category: 'table', code: 'available', name: 'Available', description: 'Table is available for reservation' },
  { category: 'table', code: 'occupied', name: 'Occupied', description: 'Table is currently occupied' },
  { category: 'table', code: 'reserved', name: 'Reserved', description: 'Table is reserved' },
  { category: 'table', code: 'out_of_order', name: 'Out of Order', description: 'Table is out of order and unavailable' },
] as const;