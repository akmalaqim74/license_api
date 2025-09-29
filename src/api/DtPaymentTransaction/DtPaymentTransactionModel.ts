import { z } from "zod";

export type DtPaymentTransaction = {
    pytr_id: number;
    pytr_remarks?: string;
    pytr_status: number;
    pytr_type: string;
    pytr_created_date: string;
    general_status?: any;
}

export const CreateDtPaymentTransactionSchema = z.object({
    pytr_remarks: z.string().optional(),
    pytr_status: z.number().min(1),
    pytr_type: z.string().min(1).max(100),
});

export const DtPaymentTransactionDtoSchema = z.object({
    pytr_id: z.number().min(1),
    pytr_remarks: z.string().optional(),
    pytr_status: z.number().min(1),
    pytr_type: z.string().min(1).max(100),
    pytr_created_date: z.string(),
    general_status: z.any().optional(),
}).strict();

export type DtPaymentTransactionDto = z.infer<typeof DtPaymentTransactionDtoSchema>;