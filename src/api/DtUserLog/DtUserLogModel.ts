import { z } from "zod";

export type DtUserLog = {
    uslo_id: number;
    uslo_user_id?: number;
    uslo_action: string;
    uslo_ip_address?: string;
    uslo_user_agent?: string;
    uslo_metadata?: Record<string, any>;
    uslo_created_date: Date;
}

export const CreateDtUserLogSchema = z.object({
    uslo_user_id: z.number().min(1).optional(),
    uslo_action: z.string().min(1).max(100),
    uslo_ip_address: z.string().max(45).optional(),
    uslo_user_agent: z.string().optional(),
    uslo_metadata: z.record(z.any()).optional(),
});

export const DtUserLogDtoSchema = z.object({
    uslo_id: z.number().min(1),
    uslo_user_id: z.number().min(1).optional(),
    uslo_action: z.string().min(1).max(100),
    uslo_ip_address: z.string().max(45).optional(),
    uslo_user_agent: z.string().optional(),
    uslo_metadata: z.record(z.any()).optional(),
    uslo_created_date: z.date(),
}).strict();

// Common log actions
export const UserLogActions = {
    LOGIN: 'login',
    LOGOUT: 'logout',
    REGISTER: 'register',
    PASSWORD_CHANGE: 'password_change',
    PASSWORD_RESET: 'password_reset',
    PROFILE_UPDATE: 'profile_update',
    EMAIL_VERIFY: 'email_verify',
    PHONE_VERIFY: 'phone_verify',
    OAUTH_LOGIN: 'oauth_login',
    GUEST_LOGIN: 'guest_login',
    ROLE_CHANGE: 'role_change',
    ACCOUNT_DELETE: 'account_delete',
    FAILED_LOGIN: 'failed_login',
} as const;

export type DtUserLogDto = z.infer<typeof DtUserLogDtoSchema>;
export type CreateDtUserLogInput = z.infer<typeof CreateDtUserLogSchema>;
export type UserLogAction = typeof UserLogActions[keyof typeof UserLogActions];
