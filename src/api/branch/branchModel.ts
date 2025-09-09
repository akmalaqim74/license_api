import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Opening hours schema for branch operating hours
const OpeningHoursSchema = z.object({
  monday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  tuesday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  wednesday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  thursday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  friday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  saturday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
  sunday: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    close: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    closed: z.boolean().default(false),
  }),
});

// Base schema for branch data aligned with dt_branch table
const BranchBaseSchema = z.object({
  name: z.string().min(1, "Branch name is required"),
  code: z.string().min(1, "Branch code is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  postalCode: z.string().min(5, "Postal code is required"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 characters"),
  latitude: z.number().min(-90).max(90, "Latitude must be between -90 and 90"),
  longitude: z.number().min(-180).max(180, "Longitude must be between -180 and 180"),
  openingHoursData: OpeningHoursSchema,
  isActive: z.boolean().default(true),
  supportsPickup: z.boolean().default(true),
  supportsReservations: z.boolean().default(true),
  maxReservationDays: z.number().min(1).max(30).default(7),
});

// Complete Branch schema with all fields
export const BranchSchema = BranchBaseSchema.extend({
  guid: z.string().uuid("Invalid branch ID format"),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

// Branch with distance (for location-based queries)
export const BranchWithDistanceSchema = BranchSchema.extend({
  distance: z.number().describe("Distance in kilometers"),
});

export type Branch = z.infer<typeof BranchSchema>;
export type BranchWithDistance = z.infer<typeof BranchWithDistanceSchema>;

// Input validation for GET /branches/:guid endpoint
export const GetBranchSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid branch ID format")
  }),
});

// Input validation for GET /branches/nearby endpoint
export const GetNearbyBranchesSchema = z.object({
  query: z.object({
    latitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-90).max(90)),
    longitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-180).max(180)),
    radius: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0.1).max(100)).optional().default("10"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(50)).optional().default("20"),
  }),
});

// Input validation for POST /branches endpoint
export const CreateBranchInputSchema = BranchBaseSchema;

export const CreateBranchSchema = z.object({
  body: CreateBranchInputSchema,
});

// Input validation for PUT /branches/:guid endpoint
export const UpdateBranchInputSchema = BranchBaseSchema.partial();

export const UpdateBranchSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid branch ID format")
  }),
  body: UpdateBranchInputSchema,
});

// Input validation for DELETE /branches/:guid endpoint
export const DeleteBranchSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid branch ID format")
  }),
});

// Search branches schema
export const SearchBranchesSchema = z.object({
  query: z.object({
    search: z.string().min(1, "Search term is required").optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    supportsPickup: z.string().transform(val => val === 'true').optional(),
    supportsReservations: z.string().transform(val => val === 'true').optional(),
    isActive: z.string().transform(val => val === 'true').optional().default("true"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(50)).optional().default("20"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
  }),
});