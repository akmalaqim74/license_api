import { z } from "zod";

export type LtCategory = {
    ctgry_id: number;
    ctgry_name_en: string;
    ctgry_name_bm: string;
    ctgry_code: string;
    ctgry_description?: string;
    ctgry_img_id: number;
}

export const CreateLtCategorySchema = z.object({
    ctgry_name_en: z.string().min(1).max(200),
    ctgry_name_bm: z.string().min(1).max(200),
    ctgry_code: z.string().min(1).max(50),
    ctgry_description: z.string().optional(),
    ctgry_img_id: z.number().min(1),
});

export const LtCategoryDtoSchema = z.object({
    ctgry_id: z.number().min(1),
    ctgry_name_en: z.string().min(1).max(200),
    ctgry_name_bm: z.string().min(1).max(200),
    ctgry_code: z.string().min(1).max(50),
    ctgry_description: z.string().optional(),
    ctgry_img_id: z.number().min(1),
}).strict();

export type LtCategoryDto = z.infer<typeof LtCategoryDtoSchema>;