import { z } from "zod";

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
}).strict();

export type DtBranchMenuDto = z.infer<typeof DtBranchMenuDtoSchema>;