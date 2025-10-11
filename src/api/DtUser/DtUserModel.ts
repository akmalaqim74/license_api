import { z } from "zod";

export type DtUser = {
    user_id: number;
    user_guid: string;
    user_mobile?: string;
    user_email?: string;
    user_hash_password?: string;
    user_oauth_provider?: string;
    user_oauth_id?: string;
    user_is_guest: boolean;
    user_gsts_status: number;
    user_created_date: Date;
    user_updated_date: Date;
    user_last_login?: Date;
}

export const CreateDtUserSchema = z.object({
    user_mobile: z.string().min(1).max(20).optional(),
    user_email: z.string().email().max(255).optional(),
    user_hash_password: z.string().min(6).max(255).optional(),
    user_oauth_provider: z.string().max(50).optional(),
    user_oauth_id: z.string().max(255).optional(),
    user_is_guest: z.boolean().default(false),
    user_gsts_status: z.number().min(0).max(10).default(1),
}).refine(
    (data) => data.user_email || data.user_mobile,
    {
        message: "Either email or mobile is required",
        path: ["user_email"],
    }
);

export const UpdateDtUserSchema = z.object({
    user_mobile: z.string().min(1).max(20).optional(),
    user_email: z.string().email().max(255).optional(),
    user_hash_password: z.string().min(6).max(255).optional(),
    user_oauth_provider: z.string().max(50).optional(),
    user_oauth_id: z.string().max(255).optional(),
    user_is_guest: z.boolean().optional(),
    user_gsts_status: z.number().min(0).max(10).optional(),
    user_last_login: z.string().datetime().optional(),
});

export const DtUserDtoSchema = z.object({
    user_id: z.number().min(1),
    user_guid: z.string().uuid(),
    user_mobile: z.string().min(1).max(20).optional(),
    user_email: z.string().email().max(255).optional(),
    user_oauth_provider: z.string().max(50).optional(),
    user_oauth_id: z.string().max(255).optional(),
    user_is_guest: z.boolean(),
    user_gsts_status: z.number().min(0).max(10),
    user_created_date: z.date(),
    user_updated_date: z.date(),
    user_last_login: z.date().optional(),
}).strict();

// Authentication schemas
export const RegisterUserSchema = z.object({
    user_email: z.string().email().max(255).optional(),
    user_mobile: z.string().min(1).max(20).optional(),
    user_password: z.string().min(6).max(255),
}).refine(
    (data) => data.user_email || data.user_mobile,
    {
        message: "Either email or mobile is required",
        path: ["user_email"],
    }
);

export const LoginUserSchema = z.object({
    user_identifier: z.string().min(1), // Can be email or mobile
    user_password: z.string().min(1),
});

export const GuestLoginSchema = z.object({
    user_email: z.string().email().max(255).optional(),
    user_mobile: z.string().min(1).max(20).optional(),
}).refine(
    (data) => data.user_email || data.user_mobile,
    {
        message: "Either email or mobile is required",
        path: ["user_email"],
    }
);

export const OAuthLoginSchema = z.object({
    user_oauth_provider: z.string().min(1).max(50),
    user_oauth_id: z.string().min(1).max(255),
    user_email: z.string().email().max(255).optional(),
    user_mobile: z.string().min(1).max(20).optional(),
});

export type DtUserDto = z.infer<typeof DtUserDtoSchema>;
export type CreateDtUserInput = z.infer<typeof CreateDtUserSchema>;
export type UpdateDtUserInput = z.infer<typeof UpdateDtUserSchema>;
export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
export type LoginUserInput = z.infer<typeof LoginUserSchema>;
export type GuestLoginInput = z.infer<typeof GuestLoginSchema>;
export type OAuthLoginInput = z.infer<typeof OAuthLoginSchema>;
