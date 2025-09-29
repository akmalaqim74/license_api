import { z } from "zod";

export type LtGeneralLookup = {
    gnlk_id: number;
    gnlk_category: string;
    gnlk_code: string;
    gnlk_label_en: string;
    gnlk_label_my: string;
    gnlk_gsts_status: number;
    general_status?: any;
}

export const CreateLtGeneralLookupSchema = z.object({
    gnlk_category: z.string().min(1).max(100),
    gnlk_code: z.string().min(1).max(50),
    gnlk_label_en: z.string().min(1).max(200),
    gnlk_label_my: z.string().min(1).max(200),
    gnlk_gsts_status: z.number().min(1),
});

export const LtGeneralLookupDtoSchema = z.object({
    gnlk_id: z.number().min(1),
    gnlk_category: z.string().min(1).max(100),
    gnlk_code: z.string().min(1).max(50),
    gnlk_label_en: z.string().min(1).max(200),
    gnlk_label_my: z.string().min(1).max(200),
    gnlk_gsts_status: z.number().min(1),
    general_status: z.any().optional(),
}).strict();

export type LtGeneralLookupDto = z.infer<typeof LtGeneralLookupDtoSchema>;