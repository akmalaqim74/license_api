import { z } from "zod";

export type DtUserRole = {
    usro_id: number;
    usro_user_id: number;
    usro_role_name: string;
    usro_is_active: boolean;
    usro_created_date: Date;
    usro_updated_date: Date;
}

export const CreateDtUserRoleSchema = z.object({
    usro_user_id: z.number().min(1),
    usro_role_name: z.string().min(1).max(50),
    usro_is_active: z.boolean().default(true),
});

export const UpdateDtUserRoleSchema = z.object({
    usro_role_name: z.string().min(1).max(50).optional(),
    usro_is_active: z.boolean().optional(),
});

export const DtUserRoleDtoSchema = z.object({
    usro_id: z.number().min(1),
    usro_user_id: z.number().min(1),
    usro_role_name: z.string().min(1).max(50),
    usro_is_active: z.boolean(),
    usro_created_date: z.date(),
    usro_updated_date: z.date(),
}).strict();

export type DtUserRoleDto = z.infer<typeof DtUserRoleDtoSchema>;
export type CreateDtUserRoleInput = z.infer<typeof CreateDtUserRoleSchema>;
export type UpdateDtUserRoleInput = z.infer<typeof UpdateDtUserRoleSchema>;
