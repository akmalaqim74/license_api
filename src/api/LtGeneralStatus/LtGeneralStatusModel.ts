import { z } from "zod";

export type LtGeneralStatus = {
    gsts_id: number;
    gsts_description_en?: string;
    gsts_description_my?: string;
    gsts_code: string;
    gsts_created_date: string;
}

export const CreateLtGeneralStatusSchema = z.object({
    gsts_description_en: z.string().optional(),
    gsts_description_my: z.string().optional(),
    gsts_code: z.string().min(1).max(50),
});

export const LtGeneralStatusDtoSchema = z.object({
    gsts_id: z.number().min(1),
    gsts_description_en: z.string().optional(),
    gsts_description_my: z.string().optional(),
    gsts_code: z.string().min(1).max(50),
    gsts_created_date: z.string(),
}).strict();

export type LtGeneralStatusDto = z.infer<typeof LtGeneralStatusDtoSchema>;