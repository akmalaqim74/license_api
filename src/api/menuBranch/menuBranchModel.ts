import { z } from "zod";

export type MenuBranch = {
  guid: string;
  menuItemGuid: string;
  branchGuid: string;
  branchPrice?: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
};

export const CreateMenuBranchSchema = z.object({
  branchPrice: z.number().positive().optional(),
  isAvailable: z.boolean().optional().default(true),
});

export const UpdateMenuBranchSchema = z.object({
  branchPrice: z.number().positive().optional(),
  isAvailable: z.boolean().optional(),
});

export const BulkAddMenuBranchSchema = z.object({
  menuItems: z.array(z.object({
    menuItemGuid: z.string().uuid(),
    branchPrice: z.number().positive().optional(),
    isAvailable: z.boolean().optional().default(true),
  })).min(1),
});