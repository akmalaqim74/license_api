import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CreateUserAddressInputSchema,
  CreateUserAddressSchema,
  DeleteUserAddressSchema,
  GeocodeAddressSchema,
  GeocodeResponseSchema,
  GetUserAddressSchema,
  GetUserAddressesSchema,
  ReverseGeocodeSchema,
  SetDefaultAddressSchema,
  UpdateUserAddressInputSchema,
  UpdateUserAddressSchema,
  UserAddressSchema,
} from "@/api/userAddress/userAddressModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { userAddressController } from "./userAddressController";

export const userAddressRegistry = new OpenAPIRegistry();
export const userAddressRouter: Router = express.Router();

// Register schemas
userAddressRegistry.register("UserAddress", UserAddressSchema);
userAddressRegistry.register("GeocodeResponse", GeocodeResponseSchema);

// POST /users/:userGuid/addresses - Create new user address
userAddressRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{userGuid}/addresses",
  tags: ["User Address"],
  request: {
    params: CreateUserAddressSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: CreateUserAddressInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "User address created successfully", 201),
});

userAddressRouter.post("/:userGuid/addresses", validateRequest(CreateUserAddressSchema), userAddressController.createUserAddress);

// GET /users/:userGuid/addresses - Get all addresses for user
userAddressRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/addresses",
  tags: ["User Address"],
  request: {
    params: GetUserAddressesSchema.shape.params,
    query: GetUserAddressesSchema.shape.query,
  },
  responses: createApiResponse(z.array(UserAddressSchema), "Success"),
});

userAddressRouter.get("/:userGuid/addresses", validateRequest(GetUserAddressesSchema), userAddressController.getUserAddresses);

// GET /users/:userGuid/addresses/default - Get user's default address
userAddressRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/addresses/default",
  tags: ["User Address"],
  request: {
    params: z.object({
      userGuid: z.string().uuid("Invalid user ID format"),
    }),
  },
  responses: createApiResponse(UserAddressSchema, "Success"),
});

userAddressRouter.get("/:userGuid/addresses/default", userAddressController.getUserDefaultAddress);

// GET /users/:userGuid/addresses/:guid - Get specific address for user
userAddressRegistry.registerPath({
  method: "get",
  path: "/api/v1/users/{userGuid}/addresses/{guid}",
  tags: ["User Address"],
  request: {
    params: GetUserAddressSchema.shape.params,
  },
  responses: createApiResponse(UserAddressSchema, "Success"),
});

userAddressRouter.get("/:userGuid/addresses/:guid", validateRequest(GetUserAddressSchema), userAddressController.getUserAddress);

// PUT /users/:userGuid/addresses/:guid - Update user address
userAddressRegistry.registerPath({
  method: "put",
  path: "/api/v1/users/{userGuid}/addresses/{guid}",
  tags: ["User Address"],
  request: {
    params: UpdateUserAddressSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateUserAddressInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "User address updated successfully"),
});

userAddressRouter.put("/:userGuid/addresses/:guid", validateRequest(UpdateUserAddressSchema), userAddressController.updateUserAddress);

// POST /users/:userGuid/addresses/:guid/set-default - Set address as default
userAddressRegistry.registerPath({
  method: "post",
  path: "/api/v1/users/{userGuid}/addresses/{guid}/set-default",
  tags: ["User Address"],
  request: {
    params: SetDefaultAddressSchema.shape.params,
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Address set as default successfully"),
});

userAddressRouter.post("/:userGuid/addresses/:guid/set-default", validateRequest(SetDefaultAddressSchema), userAddressController.setDefaultAddress);

// DELETE /users/:userGuid/addresses/:guid - Delete user address
userAddressRegistry.registerPath({
  method: "delete",
  path: "/api/v1/users/{userGuid}/addresses/{guid}",
  tags: ["User Address"],
  request: {
    params: DeleteUserAddressSchema.shape.params,
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "User address deleted successfully"),
});

userAddressRouter.delete("/:userGuid/addresses/:guid", validateRequest(DeleteUserAddressSchema), userAddressController.deleteUserAddress);

// POST /geocoding/geocode - Geocode address to coordinates
userAddressRegistry.registerPath({
  method: "post",
  path: "/api/v1/geocoding/geocode",
  tags: ["User Address", "Geocoding"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: GeocodeAddressSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(GeocodeResponseSchema, "Address geocoded successfully"),
});

userAddressRouter.post("/geocoding/geocode", validateRequest(GeocodeAddressSchema), userAddressController.geocodeAddress);

// GET /geocoding/reverse - Reverse geocode coordinates to address
userAddressRegistry.registerPath({
  method: "get",
  path: "/api/v1/geocoding/reverse",
  tags: ["User Address", "Geocoding"],
  request: {
    query: ReverseGeocodeSchema.shape.query,
  },
  responses: createApiResponse(z.object({ formattedAddress: z.string() }), "Coordinates reverse geocoded successfully"),
});

userAddressRouter.get("/geocoding/reverse", validateRequest(ReverseGeocodeSchema), userAddressController.reverseGeocode);

// GET /addresses/radius - Find addresses within delivery radius
userAddressRegistry.registerPath({
  method: "get",
  path: "/api/v1/addresses/radius",
  tags: ["User Address", "Delivery"],
  request: {
    query: z.object({
      latitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-90).max(90)),
      longitude: z.string().transform(val => parseFloat(val)).pipe(z.number().min(-180).max(180)),
      radius: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0.1).max(100)).optional().default("10"),
    }),
  },
  responses: createApiResponse(z.array(UserAddressSchema), "Addresses within radius retrieved successfully"),
});

userAddressRouter.get("/addresses/radius", userAddressController.findAddressesWithinRadius);