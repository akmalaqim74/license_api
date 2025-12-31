import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// ============================================
// LOOKUP SCHEMAS
// ============================================

// State Schema
export const StateSchema = z.object({
    stt_id: z.string().uuid(),
    stt_code: z.string(),
    stt_name: z.string(),
    stt_is_active: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});

export type State = z.infer<typeof StateSchema>;

// Phase Schema
export const PhaseSchema = z.object({
    phs_id: z.string().uuid(),
    phs_code: z.string(),
    phs_name: z.string(),
    phs_description: z.string().optional(),
    phs_is_active: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});

export type Phase = z.infer<typeof PhaseSchema>;

// General Status Schema
export const GeneralStatusSchema = z.object({
    gsts_id: z.string().uuid(),
    gsts_code: z.string(),
    gsts_name: z.string(),
    gsts_is_active: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
});

export type GeneralStatus = z.infer<typeof GeneralStatusSchema>;

// ============================================
// LICENSE EXTRAS SCHEMA
// ============================================

export const LicenseExtrasSchema = z.object({
    lcex_id: z.string().uuid(),
    lcex_lcns_id: z.string().uuid(),
    lcex_situationships_count: z.number().int().min(0).optional().nullable(),
    lcex_dating_apps_count: z.number().int().min(0).optional().nullable(),
    lcex_ghosted_count: z.number().int().min(0).optional().nullable(),
    lcex_self_focus_count: z.number().int().min(0).optional().nullable(),
    lcex_bonus_titles: z.array(z.string()).optional().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
});

export type LicenseExtras = z.infer<typeof LicenseExtrasSchema>;

// ============================================
// LICENSE SCHEMA
// ============================================

export const LicenseSchema = z.object({
    lcns_id: z.string().uuid(),
    lcns_number: z.string(),
    lcns_name: z.string(),
    lcns_photo_url: z.string().optional().nullable(),
    lcns_single_since: z.string(), // ISO date string
    lcns_phs_id: z.string().uuid(),
    lcns_stt_id: z.string().uuid(),
    lcns_title: z.string().optional().nullable(),
    lcns_issued_at: z.string(),
    lcns_expires_at: z.string().optional().nullable(),
    lcns_gsts_id: z.string().uuid(),
    created_at: z.string(),
    updated_at: z.string(),
});

export type License = z.infer<typeof LicenseSchema>;

// License with Relations (for response)
export const LicenseWithRelationsSchema = LicenseSchema.extend({
    phase: PhaseSchema.optional().nullable(),
    state: StateSchema.optional().nullable(),
    status: GeneralStatusSchema.optional().nullable(),
    extras: LicenseExtrasSchema.optional().nullable(),
});

export type LicenseWithRelations = z.infer<typeof LicenseWithRelationsSchema>;

// ============================================
// INPUT SCHEMAS (for validation)
// ============================================

// Create License Input
export const CreateLicenseInputSchema = z.object({
    name: z.string().min(1).max(255).openapi({
        description: "Name of the license holder",
        example: "Ahmad Bin Abu"
    }),
    single_since: z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid date format"
    }).openapi({
        description: "Date when became single (ISO format)",
        example: "2023-01-01"
    }),
    phase_id: z.string().uuid().openapi({
        description: "Phase ID from lt_phase_phs table",
        example: "123e4567-e89b-12d3-a456-426614174000"
    }),
    state_id: z.string().uuid().openapi({
        description: "State ID from lt_state_stt table",
        example: "123e4567-e89b-12d3-a456-426614174001"
    }),
});

export type CreateLicenseInput = z.infer<typeof CreateLicenseInputSchema>;

// Renew License Input
export const RenewLicenseInputSchema = z.object({
    phase_id: z.string().uuid().optional().openapi({
        description: "Optional: Update phase during renewal",
        example: "123e4567-e89b-12d3-a456-426614174000"
    }),
});

export type RenewLicenseInput = z.infer<typeof RenewLicenseInputSchema>;

// Update Extras Input
export const UpdateExtrasInputSchema = z.object({
    situationships_count: z.number().int().min(0).optional().openapi({
        description: "Number of situationships",
        example: 3
    }),
    dating_apps_count: z.number().int().min(0).optional().openapi({
        description: "Number of dating apps used",
        example: 5
    }),
    ghosted_count: z.number().int().min(0).optional().openapi({
        description: "Number of times ghosted",
        example: 2
    }),
    self_focus_count: z.number().int().min(0).optional().openapi({
        description: "Self-improvement activities count",
        example: 10
    }),
});

export type UpdateExtrasInput = z.infer<typeof UpdateExtrasInputSchema>;

// License Number Param Validation
export const LicenseNumberParamSchema = z.object({
    licenseNumber: z.string().regex(/^[A-Z]{3}-\d{4}-\d{4}$/, {
        message: "Invalid license number format. Expected format: XXX-YYYY-NNNN"
    }).openapi({
        description: "License number in format STATE-YEAR-INCREMENT",
        example: "SGR-2025-0001"
    }),
});

export type LicenseNumberParam = z.infer<typeof LicenseNumberParamSchema>;

// ============================================
// ACTIVITY LOG SCHEMA
// ============================================

export const ActivityLogSchema = z.object({
    aclg_id: z.string().uuid(),
    aclg_lcns_id: z.string().uuid().optional().nullable(),
    aclg_action: z.string(),
    aclg_ip_address: z.string().optional().nullable(),
    aclg_user_agent: z.string().optional().nullable(),
    aclg_metadata: z.record(z.any()).optional().nullable(),
    created_at: z.string(),
});

export type ActivityLog = z.infer<typeof ActivityLogSchema>;

// Activity Log Input
export const CreateActivityLogInputSchema = z.object({
    aclg_lcns_id: z.string().uuid().optional().nullable(),
    aclg_action: z.string(),
    aclg_ip_address: z.string().optional().nullable(),
    aclg_user_agent: z.string().optional().nullable(),
    aclg_metadata: z.record(z.any()).optional().nullable(),
});

export type CreateActivityLogInput = z.infer<typeof CreateActivityLogInputSchema>;
