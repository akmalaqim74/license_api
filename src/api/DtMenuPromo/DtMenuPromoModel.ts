import { z } from "zod";

export type DtMenuPromo = {
    mepr_id: number;
    brme_id: number;
    mepr_status: number;
    mepr_description?: string;
    mepr_start_date: string;
    mepr_end_date: string;
    mepr_percentage: number;
}

export const CreateDtMenuPromoSchema = z.object({
    brme_id: z.number().min(1),
    mepr_status: z.number().min(0).max(1),
    mepr_description: z.string().optional(),
    mepr_start_date: z.string(),
    mepr_end_date: z.string(),
    mepr_percentage: z.number().min(0).max(100),
});

export const DtMenuPromoDtoSchema = z.object({
    mepr_id: z.number().min(1),
    brme_id: z.number().min(1),
    mepr_status: z.number().min(0).max(1),
    mepr_description: z.string().optional(),
    mepr_start_date: z.string(),
    mepr_end_date: z.string(),
    mepr_percentage: z.number().min(0).max(100),
}).strict();

export type DtMenuPromoDto = z.infer<typeof DtMenuPromoDtoSchema>;