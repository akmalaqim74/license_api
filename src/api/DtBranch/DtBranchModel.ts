import { b } from "vitest/dist/chunks/suite.B2jumIFP";
import { z } from "zod";

export type DtBranch = {
    branch_id: number;
    branch_name: string;
    branch_address: string;
    branch_address2?: string;
    branch_postcode: string;
    branch_img_url: number;
    branch_status: number;
    branch_longitude?: number;
    branch_latitude?: number;
    branch_phone?: string;
}

export const CreateDtBranchSchema = z.object({
    branch_name: z.string().min(1).max(100),
    branch_address: z.string().min(1).max(200),
    branch_address2: z.string().min(1).max(200).optional(),
    branch_postcode: z.string().min(1).max(20),
    branch_img_url: z.number().min(1),
    branch_status: z.number().min(0).max(1),
    branch_longitude: z.number().max(50).optional(),
    branch_latitude: z.number().max(50).optional(),
    branch_phone: z.string().max(20).optional(),
});

export const UpdateDtBranchSchema = z.object({
    branch_name: z.string().min(1).max(100).optional(),
    branch_address: z.string().min(1).max(200).optional(),
    branch_address2: z.string().min(1).max(200).optional(),
    branch_postcode: z.string().min(1).max(20).optional(),
    branch_img_url: z.number().min(1).optional(),
    branch_status: z.number().min(0).max(1).optional(),
    branch_longitude: z.number().max(50).optional(),
    branch_latitude: z.number().max(50).optional(),
    branch_phone: z.string().max(20).optional(),
});

export const DtBranchDtoSchema = z.object({
    branch_id: z.number().min(1),
    branch_name: z.string().min(1).max(100),
    branch_address: z.string().min(1).max(200),
    branch_address2: z.string().min(1).max(200).optional(),
    branch_postcode: z.string().min(1).max(20),
    branch_img_url: z.number().min(1),
    branch_status: z.number().min(0).max(1),
    branch_longitude: z.number().max(50).optional(),
    branch_latitude: z.number().max(50).optional(),
    branch_phone: z.string().max(20).optional(),
}).strict();

export type DtBranchDto = z.infer<typeof DtBranchDtoSchema>;
export type CreateDtBranchSchema = z.infer<typeof CreateDtBranchSchema>;
export type UpdateDtBranchSchema = z.infer<typeof UpdateDtBranchSchema>;