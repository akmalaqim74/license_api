import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import multer from "multer";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { validateRequest } from "@/common/utils/httpHandlers";
import { licenseController } from "./LicenseController";
import {
    CreateLicenseInputSchema,
    RenewLicenseInputSchema,
    UpdateExtrasInputSchema,
    LicenseNumberParamSchema,
    LicenseWithRelationsSchema,
    LicenseExtrasSchema,
    StateSchema,
    PhaseSchema,
} from "./LicenseModel";

export const licenseRegistry = new OpenAPIRegistry();
export const licenseRouter: Router = express.Router();

// Configure multer for file upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed'));
        }
        cb(null, true);
    },
});

// ============================================
// REGISTER SCHEMAS
// ============================================

licenseRegistry.register("LicenseWithRelations", LicenseWithRelationsSchema);
licenseRegistry.register("LicenseExtras", LicenseExtrasSchema);
licenseRegistry.register("State", StateSchema);
licenseRegistry.register("Phase", PhaseSchema);

// ============================================
// REGISTER ROUTES IN OPENAPI
// ============================================

// 1. POST /license/register
licenseRegistry.registerPath({
    method: "post",
    path: "/api/v1/license/register",
    tags: ["License"],
    description: "Register a new single license",
    request: {
        body: {
            content: {
                "multipart/form-data": {
                    schema: z.object({
                        name: z.string().openapi({
                            description: "Name of the license holder",
                            example: "Ahmad Bin Abu"
                        }),
                        single_since: z.string().openapi({
                            description: "Date when became single (ISO format)",
                            example: "2023-01-01"
                        }),
                        phase_id: z.string().uuid().openapi({
                            description: "Phase ID from lookup",
                            example: "123e4567-e89b-12d3-a456-426614174000"
                        }),
                        state_id: z.string().uuid().openapi({
                            description: "State ID from lookup",
                            example: "123e4567-e89b-12d3-a456-426614174001"
                        }),
                        photo: z.string().optional().openapi({
                            description: "Photo file (optional)",
                            type: "string",
                            format: "binary"
                        }),
                    }),
                },
            },
        },
    },
    responses: createApiResponse(LicenseWithRelationsSchema, "License created successfully"),
});

// 2. PUT /license/renew/:licenseNumber
licenseRegistry.registerPath({
    method: "put",
    path: "/api/v1/license/renew/{licenseNumber}",
    tags: ["License"],
    description: "Renew an existing license",
    request: {
        params: z.object({
            licenseNumber: z.string().openapi({
                description: "License number (e.g., SGR-2025-0001)",
                example: "SGR-2025-0001"
            }),
        }),
        body: {
            content: {
                "application/json": {
                    schema: RenewLicenseInputSchema,
                },
            },
        },
    },
    responses: createApiResponse(LicenseWithRelationsSchema, "License renewed successfully"),
});

// 3. PUT /license/:licenseNumber/extras
licenseRegistry.registerPath({
    method: "put",
    path: "/api/v1/license/{licenseNumber}/extras",
    tags: ["License"],
    description: "Update license extras (statistics and bonus titles)",
    request: {
        params: z.object({
            licenseNumber: z.string().openapi({
                description: "License number (e.g., SGR-2025-0001)",
                example: "SGR-2025-0001"
            }),
        }),
        body: {
            content: {
                "application/json": {
                    schema: UpdateExtrasInputSchema,
                },
            },
        },
    },
    responses: createApiResponse(LicenseExtrasSchema, "Extras updated successfully"),
});

// 4. GET /license/:licenseNumber
licenseRegistry.registerPath({
    method: "get",
    path: "/api/v1/license/{licenseNumber}",
    tags: ["License"],
    description: "Get license by license number",
    request: {
        params: z.object({
            licenseNumber: z.string().openapi({
                description: "License number (e.g., SGR-2025-0001)",
                example: "SGR-2025-0001"
            }),
        }),
    },
    responses: createApiResponse(LicenseWithRelationsSchema, "License retrieved successfully"),
});

// 5. GET /lookup/states
licenseRegistry.registerPath({
    method: "get",
    path: "/api/v1/lookup/states",
    tags: ["Lookup"],
    description: "Get all Malaysian states",
    responses: createApiResponse(z.array(StateSchema), "States retrieved successfully"),
});

// 6. GET /lookup/phases
licenseRegistry.registerPath({
    method: "get",
    path: "/api/v1/lookup/phases",
    tags: ["Lookup"],
    description: "Get all relationship phases",
    responses: createApiResponse(z.array(PhaseSchema), "Phases retrieved successfully"),
});

// ============================================
// DEFINE ROUTES
// ============================================

// License routes
licenseRouter.post(
    "/register",
    upload.single('photo'),
    validateRequest(CreateLicenseInputSchema),
    licenseController.register
);

licenseRouter.put(
    "/renew/:licenseNumber",
    validateRequest(RenewLicenseInputSchema),
    licenseController.renew
);

licenseRouter.put(
    "/:licenseNumber/extras",
    validateRequest(UpdateExtrasInputSchema),
    licenseController.updateExtras
);

licenseRouter.get(
    "/:licenseNumber",
    licenseController.getByLicenseNumber
);

// Lookup routes
licenseRouter.get(
    "/lookup/states",
    licenseController.getStates
);

licenseRouter.get(
    "/lookup/phases",
    licenseController.getPhases
);
