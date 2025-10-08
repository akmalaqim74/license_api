import { z } from "zod";

export type DtOrder = {
    odr_id: number;
    odr_user_guid: string;
    odr_type: string;
    odr_order_number: string;
    odr_created_date: string;
    odr_total_amount: number;
    odr_tax: number;
    odr_final_amount: number;
    odr_mepr_id: number;
    odr_discount_amount: number;
    odr_branch_id: number;
    odr_remark?: string;
    odr_gsts_status: number;
    odr_pytr_id: number;
    branch?: any;
    general_status?: any;
    payment_transaction?: any;
}

export const CreateDtOrderItemSchema = z.object({
    orim_brme_id: z.number().min(1),
    orim_quantity: z.number().min(1),
    orim_customization: z.any().optional(),
    orim_special_instruction: z.string().optional(),
});

export const CreateDtOrderSchema = z.object({
    odr_user_guid: z.string().uuid(),
    odr_type: z.number().min(1),
    odr_branch_id: z.number().min(1),
    odr_remark: z.string().optional(),
    odr_gsts_status: z.number().min(1),
    odr_pytr_id: z.number().min(0).optional(),
    odr_mepr_id: z.number().min(1).optional(),
    items: z.array(CreateDtOrderItemSchema).min(1)
});

export const DtOrderDtoSchema = z.object({
    odr_id: z.number().min(1),
    odr_user_guid: z.string().uuid(),
    odr_order_number: z.string().min(1).max(50),
    odr_type: z.number().min(1),
    odr_created_date: z.string(),
    odr_total_amount: z.number().min(0),
    odr_tax: z.number().min(0),
    odr_final_amount: z.number().min(0),
    odr_mepr_id: z.number().min(1),
    odr_discount_amount: z.number().min(0),
    odr_branch_id: z.number().min(1),
    odr_remark: z.string().optional(),
    odr_gsts_status: z.number().min(1),
    odr_pytr_id: z.number().min(1),
    branch: z.any().optional(),
    general_status: z.any().optional(),
    payment_transaction: z.any().optional(),
    items: z.array(z.any()).optional(),
}).strict();

export type DtOrderDto = z.infer<typeof DtOrderDtoSchema>;