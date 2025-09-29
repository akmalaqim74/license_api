// ================== LIBRARY IMPORTS ==================
import { validateRequest } from "@/common/utils/httpHandlers";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import multer from 'multer';

// ================== CLASS IMPORTS ==================
import { CreateDtBranchSchema, DtBranchDto } from "./DtBranchModel";
import { Branch_Controller } from "./DtBranchController";






// Initialize OpenAPI Registry and Express Router
export const DtBranchRegistry = new OpenAPIRegistry();
export const DtBranchRouter: Router = express.Router();

DtBranchRouter.get(
    "/:id",
    Branch_Controller.findById
);


// DtBranchRouter.get(
//     "/all",
//     Branch_Service.findAll

// );

export default DtBranchRouter;