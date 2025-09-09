import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Base schema for user address data aligned with dt_user_address table
const UserAddressBaseSchema = z.object({
  userGuid: z.string().uuid("Invalid user ID format"),
  label: z.string().min(1, "Address label is required").max(50),
  addressLine1: z.string().min(1, "Address line 1 is required").max(255),
  addressLine2: z.string().max(255).optional().nullable(),
  city: z.string().min(1, "City is required").max(100),
  state: z.string().min(1, "State is required").max(100),
  postalCode: z.string().min(5, "Postal code is required").max(10),
  country: z.string().max(50).default("Malaysia"),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  isDefault: z.boolean().default(false),
});

// Complete User Address schema with all fields
export const UserAddressSchema = UserAddressBaseSchema.extend({
  guid: z.string().uuid("Invalid address ID format"),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

export type UserAddress = z.infer<typeof UserAddressSchema>;

// Input validation for GET /users/:userGuid/addresses endpoint
export const GetUserAddressesSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  query: z.object({
    isDeleted: z.string().transform(val => val === 'true').optional().default("false"),
  }),
});

// Input validation for GET /users/:userGuid/addresses/:guid endpoint
export const GetUserAddressSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    guid: z.string().uuid("Invalid address ID format")
  }),
});

// Input validation for POST /users/:userGuid/addresses endpoint
export const CreateUserAddressInputSchema = UserAddressBaseSchema.omit({
  userGuid: true,
});

export const CreateUserAddressSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  body: CreateUserAddressInputSchema,
});

// Input validation for PUT /users/:userGuid/addresses/:guid endpoint
export const UpdateUserAddressInputSchema = UserAddressBaseSchema.omit({
  userGuid: true,
}).partial();

export const UpdateUserAddressSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    guid: z.string().uuid("Invalid address ID format")
  }),
  body: UpdateUserAddressInputSchema,
});

// Input validation for DELETE /users/:userGuid/addresses/:guid endpoint
export const DeleteUserAddressSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    guid: z.string().uuid("Invalid address ID format")
  }),
});

// Input validation for POST /users/:userGuid/addresses/:guid/set-default endpoint
export const SetDefaultAddressSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format"),
    guid: z.string().uuid("Invalid address ID format")
  }),
});

// Geocoding request schema (for converting addresses to coordinates)
export const GeocodeAddressSchema = z.object({
  body: z.object({
    addressLine1: z.string().min(1, "Address line 1 is required"),
    addressLine2: z.string().optional().nullable(),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    postalCode: z.string().min(5, "Postal code is required"),
    country: z.string().default("Malaysia"),
  }),
});

export const GeocodeResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  formattedAddress: z.string(),
  placeId: z.string().optional(),
});

// Reverse geocoding schema (for getting address from coordinates)
export const ReverseGeocodeSchema = z.object({
  query: z.object({
    latitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-90).max(90)),
    longitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-180).max(180)),
  }),
});

export type GeocodeResponse = z.infer<typeof GeocodeResponseSchema>;