import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

// Initialize OpenAPI extensions for Zod before any schemas are created
extendZodWithOpenApi(z);

import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { pino } from "pino";

import errorHandler from "@/common/middleware/errorHandler";
import rateLimiter from "@/common/middleware/rateLimiter";
import requestLogger from "@/common/middleware/requestLogger";
import { env } from "@/common/utils/envConfig";
import cookieParser from 'cookie-parser';
import { apiKeyAuth } from "./common/middleware/securityMiddleware";



//public router
import { openAPIRouter } from "@/api-docs/openAPIRouter";
import { healthCheckRouter } from "@/api/healthCheck/healthCheckRouter";


// New Data Table routers
import { DtBranchRouter } from "@/api/DtBranch/DtBranchRouter";
import { branchHourRouter } from "@/api/DtBranchHour/DtBranchHourRouter";
import { branchMenuRouter } from "@/api/DtBranchMenu/DtBranchMenuRouter";
import { menuRouter } from "@/api/DtMenu/DtMenuRouter";
import { menuPromoRouter } from "@/api/DtMenuPromo/DtMenuPromoRouter";
import { orderRouter as dtOrderRouter } from "@/api/DtOrder/DtOrderRouter";
import { paymentTransactionRouter } from "@/api/DtPaymentTransaction/DtPaymentTransactionRouter";
import { categoryRouter } from "@/api/LtCategory/LtCategoryRouter";
import { generalLookupRouter } from "@/api/LtGeneralLookup/LtGeneralLookupRouter";
import { generalStatusRouter } from "@/api/LtGeneralStatus/LtGeneralStatusRouter";
import { DtUserRouter } from "@/api/DtUser/DtUserRouter";
import { DtUserDetailRouter } from "@/api/DtUserDetail/DtUserDetailRouter";
import { DtUserLogRouter } from "@/api/DtUserLog/DtUserLogRouter";


const logger = pino({ name: "server start" });
const app: Express = express();

// Set the application to trust the reverse proxy
app.set("trust proxy", true);
app.use(cookieParser());
// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: '*'
}));
app.use(helmet());
app.use(rateLimiter);

// Request logging
app.use(requestLogger);
// Swagger UI 
app.use("/docs", openAPIRouter);

// Public Routes
app.use("/health-check", healthCheckRouter);




// New Data Table Entity Routes
app.use("/api/v1/dt-branch", apiKeyAuth, DtBranchRouter);
app.use("/api/v1/branch-hours", apiKeyAuth, branchHourRouter);
app.use("/api/v1/branch-menus", apiKeyAuth, branchMenuRouter);
app.use("/api/v1/menus", apiKeyAuth, menuRouter);
app.use("/api/v1/menu-promos", apiKeyAuth, menuPromoRouter);
app.use("/api/v1/dt-orders", apiKeyAuth, dtOrderRouter);
app.use("/api/v1/payment-transactions", apiKeyAuth, paymentTransactionRouter);
app.use("/api/v1/categories", apiKeyAuth, categoryRouter);
app.use("/api/v1/general-lookups", apiKeyAuth, generalLookupRouter);
app.use("/api/v1/general-statuses", apiKeyAuth, generalStatusRouter);
app.use("/api/v1/dt-user", apiKeyAuth, DtUserRouter);
app.use("/api/v1/dt-user-detail", apiKeyAuth, DtUserDetailRouter);
app.use("/api/v1/dt-user-log", apiKeyAuth, DtUserLogRouter);

// Error handl
app.use(errorHandler());

export { app, logger };
