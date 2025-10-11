import { z } from "zod";

export type DtUserDetail = {
    usde_id: number;
    usde_user_id: number;
    usde_first_name?: string;
    usde_last_name?: string;
    usde_full_name?: string;
    usde_date_of_birth?: Date;
    usde_gender?: string;
    usde_avatar_url?: string;
    usde_phone_verified: boolean;
    usde_email_verified: boolean;
    usde_address?: string;
    usde_city?: string;
    usde_state?: string;
    usde_country?: string;
    usde_postal_code?: string;
    usde_created_date: Date;
    usde_updated_date: Date;
}

export const CreateDtUserDetailSchema = z.object({
    usde_user_id: z.number().min(1),
    usde_first_name: z.string().min(1).max(100).optional(),
    usde_last_name: z.string().min(1).max(100).optional(),
    usde_full_name: z.string().min(1).max(200).optional(),
    usde_date_of_birth: z.string().datetime().optional(),
    usde_gender: z.string().max(20).optional(),
    usde_avatar_url: z.string().url().optional(),
    usde_phone_verified: z.boolean().default(false),
    usde_email_verified: z.boolean().default(false),
    usde_address: z.string().optional(),
    usde_city: z.string().max(100).optional(),
    usde_state: z.string().max(100).optional(),
    usde_country: z.string().max(100).optional(),
    usde_postal_code: z.string().max(20).optional(),
});

export const UpdateDtUserDetailSchema = z.object({
    usde_first_name: z.string().min(1).max(100).optional(),
    usde_last_name: z.string().min(1).max(100).optional(),
    usde_full_name: z.string().min(1).max(200).optional(),
    usde_date_of_birth: z.string().datetime().optional(),
    usde_gender: z.string().max(20).optional(),
    usde_avatar_url: z.string().url().optional(),
    usde_phone_verified: z.boolean().optional(),
    usde_email_verified: z.boolean().optional(),
    usde_address: z.string().optional(),
    usde_city: z.string().max(100).optional(),
    usde_state: z.string().max(100).optional(),
    usde_country: z.string().max(100).optional(),
    usde_postal_code: z.string().max(20).optional(),
});

export const DtUserDetailDtoSchema = z.object({
    usde_id: z.number().min(1),
    usde_user_id: z.number().min(1),
    usde_first_name: z.string().min(1).max(100).optional(),
    usde_last_name: z.string().min(1).max(100).optional(),
    usde_full_name: z.string().min(1).max(200).optional(),
    usde_date_of_birth: z.date().optional(),
    usde_gender: z.string().max(20).optional(),
    usde_avatar_url: z.string().url().optional(),
    usde_phone_verified: z.boolean(),
    usde_email_verified: z.boolean(),
    usde_address: z.string().optional(),
    usde_city: z.string().max(100).optional(),
    usde_state: z.string().max(100).optional(),
    usde_country: z.string().max(100).optional(),
    usde_postal_code: z.string().max(20).optional(),
    usde_created_date: z.date(),
    usde_updated_date: z.date(),
}).strict();

export type DtUserDetailDto = z.infer<typeof DtUserDetailDtoSchema>;
export type CreateDtUserDetailInput = z.infer<typeof CreateDtUserDetailSchema>;
export type UpdateDtUserDetailInput = z.infer<typeof UpdateDtUserDetailSchema>;
