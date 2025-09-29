import { z } from "zod";

export type DtBranchHour = {
    brho_id: number;
    brho_branch_id: number;
    brho_day: string;
    brho_open_time: string;
    brho_close_time: string;
    branch?: any;
}

export const CreateDtBranchHourSchema = z.object({
    brho_branch_id: z.number().min(1),
    brho_day: z.string().min(1).max(50),
    brho_open_time: z.string(),
    brho_close_time: z.string(),
});

export const DtBranchHourDtoSchema = z.object({
    brho_id: z.number().min(1),
    brho_branch_id: z.number().min(1),
    brho_day: z.string().min(1).max(50),
    brho_open_time: z.string(),
    brho_close_time: z.string(),
    branch: z.any().optional(),
}).strict();

export type DtBranchHourDto = z.infer<typeof DtBranchHourDtoSchema>;