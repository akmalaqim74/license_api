import { z } from "zod";

// Import the MenuPromo type for the promotion field
export type DtMenuPromoDto = {
    mepr_id: number;
    brme_id: number;
    mepr_status: number;
    mepr_description?: string;
    mepr_start_date: string;
    mepr_end_date: string;
    mepr_percentage: number;
    branch_menu?: any;
    general_status?: any;
}

export type DtBranchMenu = {
    brme_id: number;
    brme_menu_id: number;
    brme_branch_id: number;
    brme_status: number;
    brme_description?: string;
    brme_remark?: string;
    brme_price: number;
    menu?: any;
    branch?: any;
    status?: any;
    // New optional fields for promotion
    isPromotion?: 0 | 1;
    promotion?: DtMenuPromoDto | null;
}

export const CreateDtBranchMenuSchema = z.object({
    brme_menu_id: z.number().min(1),
    brme_branch_id: z.number().min(1),
    brme_status: z.number().min(0).max(1),
    brme_description: z.string().optional(),
    brme_remark: z.string().optional(),
    brme_price: z.number().min(0),
});

export const DtBranchMenuDtoSchema = z.object({
    brme_id: z.number().min(1),
    brme_menu_id: z.number().min(1),
    brme_branch_id: z.number().min(1),
    brme_status: z.number().min(0).max(1),
    brme_description: z.string().optional(),
    brme_remark: z.string().optional(),
    brme_price: z.number().min(0),
    menu: z.any().optional(),
    branch: z.any().optional(),
    status: z.any().optional(),
    // New optional promo fields
    isPromotion: z.union([z.literal(0), z.literal(1)]).optional(),
    promotion: z.any().nullable().optional(),
}).strict();

export type DtBranchMenuDto = z.infer<typeof DtBranchMenuDtoSchema>;