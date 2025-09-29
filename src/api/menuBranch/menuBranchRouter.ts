import { Router } from "express";

import { menuBranchController } from "@/api/menuBranch/menuBranchController";
import { CreateMenuBranchSchema, UpdateMenuBranchSchema, BulkAddMenuBranchSchema } from "@/api/menuBranch/menuBranchModel";
import { validateRequest } from "@/common/utils/httpHandlers";

const menuBranchRouter = Router();

/**
 * @swagger
 * /api/v1/menu-branch/menu/{menuItemGuid}/branch/{branchGuid}:
 *   post:
 *     summary: Add menu item to branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: menuItemGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu item GUID
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branchPrice:
 *                 type: number
 *                 description: Branch-specific price (optional)
 *               isAvailable:
 *                 type: boolean
 *                 default: true
 *                 description: Availability at this branch
 *     responses:
 *       201:
 *         description: Menu item added to branch successfully
 *       409:
 *         description: Menu item already exists for this branch
 */
menuBranchRouter.post(
  "/menu/:menuItemGuid/branch/:branchGuid",
  validateRequest({ body: CreateMenuBranchSchema }),
  menuBranchController.addMenuToBranch
);

/**
 * @swagger
 * /api/v1/menu-branch/branch/{branchGuid}/menu-items:
 *   get:
 *     summary: Get all menu items for a branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *         description: Number of items to skip
 *       - in: query
 *         name: availableOnly
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Show only available items
 *     responses:
 *       200:
 *         description: Branch menu items retrieved successfully
 */
menuBranchRouter.get(
  "/branch/:branchGuid/menu-items",
  menuBranchController.getBranchMenuItems
);

/**
 * @swagger
 * /api/v1/menu-branch/menu/{menuItemGuid}/branch/{branchGuid}:
 *   get:
 *     summary: Get specific menu-branch relationship
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: menuItemGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu item GUID
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *     responses:
 *       200:
 *         description: Menu branch item retrieved successfully
 *       404:
 *         description: Menu item not found for this branch
 */
menuBranchRouter.get(
  "/menu/:menuItemGuid/branch/:branchGuid",
  menuBranchController.getMenuBranchItem
);

/**
 * @swagger
 * /api/v1/menu-branch/menu/{menuItemGuid}/branch/{branchGuid}:
 *   put:
 *     summary: Update menu item settings for a branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: menuItemGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu item GUID
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branchPrice:
 *                 type: number
 *                 description: Branch-specific price
 *               isAvailable:
 *                 type: boolean
 *                 description: Availability at this branch
 *     responses:
 *       200:
 *         description: Menu branch item updated successfully
 *       404:
 *         description: Menu item not found for this branch
 */
menuBranchRouter.put(
  "/menu/:menuItemGuid/branch/:branchGuid",
  validateRequest({ body: UpdateMenuBranchSchema }),
  menuBranchController.updateMenuBranchItem
);

/**
 * @swagger
 * /api/v1/menu-branch/menu/{menuItemGuid}/branch/{branchGuid}:
 *   delete:
 *     summary: Remove menu item from branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: menuItemGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu item GUID
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *     responses:
 *       200:
 *         description: Menu item removed from branch successfully
 *       404:
 *         description: Menu item not found for this branch
 */
menuBranchRouter.delete(
  "/menu/:menuItemGuid/branch/:branchGuid",
  menuBranchController.removeMenuFromBranch
);

/**
 * @swagger
 * /api/v1/menu-branch/menu/{menuItemGuid}/branches:
 *   get:
 *     summary: Get all branches that serve a specific menu item
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: menuItemGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu item GUID
 *       - in: query
 *         name: availableOnly
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Show only branches where item is available
 *     responses:
 *       200:
 *         description: Menu item branches retrieved successfully
 */
menuBranchRouter.get(
  "/menu/:menuItemGuid/branches",
  menuBranchController.getMenuItemBranches
);

/**
 * @swagger
 * /api/v1/menu-branch/branch/{branchGuid}/bulk-add:
 *   post:
 *     summary: Bulk add multiple menu items to a branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               menuItems:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     menuItemGuid:
 *                       type: string
 *                       format: uuid
 *                     branchPrice:
 *                       type: number
 *                     isAvailable:
 *                       type: boolean
 *                       default: true
 *                 minItems: 1
 *     responses:
 *       200:
 *         description: Bulk operation completed
 */
menuBranchRouter.post(
  "/branch/:branchGuid/bulk-add",
  validateRequest({ body: BulkAddMenuBranchSchema }),
  menuBranchController.bulkAddMenusToBranch
);

/**
 * @swagger
 * /api/v1/menu-branch/branch/{branchGuid}/categories:
 *   get:
 *     summary: Get available categories for a branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *       - in: query
 *         name: availableOnly
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Show only categories with available items
 *     responses:
 *       200:
 *         description: Branch categories retrieved successfully
 */
menuBranchRouter.get(
  "/branch/:branchGuid/categories",
  menuBranchController.getBranchCategories
);

/**
 * @swagger
 * /api/v1/menu-branch/branch/{branchGuid}/category/{categoryId}/menu-items:
 *   get:
 *     summary: Get menu items by category for a branch
 *     tags: [Menu Branch]
 *     parameters:
 *       - in: path
 *         name: branchGuid
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Branch GUID
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Category ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of items to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *         description: Number of items to skip
 *       - in: query
 *         name: availableOnly
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Show only available items
 *     responses:
 *       200:
 *         description: Branch menu items by category retrieved successfully
 */
menuBranchRouter.get(
  "/branch/:branchGuid/category/:categoryId/menu-items",
  menuBranchController.getBranchMenuByCategory
);

export { menuBranchRouter };