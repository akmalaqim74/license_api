import { z } from "zod";

export type DtMenu = {
    menu_id: number;
    menu_name: string;
    menu_gnlk_id: number;
    menu_type: string;
    menu_img_url: number;
    menu_description?: string;
    menu_ctgry_id: number;
    general_lookup?: any;
    category?: any;
}

export const CreateDtMenuSchema = z.object({
    menu_name: z.string().min(1).max(200),
    menu_gnlk_id: z.number().min(1),
    menu_type: z.string().min(1).max(100),
    menu_img_url: z.number().min(1),
    menu_description: z.string().optional(),
    menu_ctgry_id: z.number().min(1),
});

export const DtMenuDtoSchema = z.object({
    menu_id: z.number().min(1),
    menu_name: z.string().min(1).max(200),
    menu_gnlk_id: z.number().min(1),
    menu_type: z.string().min(1).max(100),
    menu_img_url: z.number().min(1),
    menu_description: z.string().optional(),
    menu_ctgry_id: z.number().min(1),
    general_lookup: z.any().optional(),
    category: z.any().optional(),
}).strict();

export type DtMenuDto = z.infer<typeof DtMenuDtoSchema>;