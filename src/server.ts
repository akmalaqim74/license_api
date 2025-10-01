import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { pino } from "pino";

import errorHandler from "@/common/middleware/errorHandler";
import rateLimiter from "@/common/middleware/rateLimiter";
import requestLogger from "@/common/middleware/requestLogger";
import { env } from "@/common/utils/envConfig";
import cookieParser from 'cookie-parser';
import { apiKeyAuth, bearerAuth } from "./common/middleware/securityMiddleware";



//public router
import { openAPIRouter } from "@/api-docs/openAPIRouter";
import { healthCheckRouter } from "@/api/healthCheck/healthCheckRouter";

// Original API routers
import { userRouter } from "@/api/user/userRouter";
import { menuItemRouter } from "@/api/menuItem/menuItemRouter";
import { orderRouter } from "@/api/order/orderRouter";
import { authRouter } from "@/api/auth/authRouter";
import { reservationRouter } from "@/api/reservation/reservationRouter";
import { lookupRouter } from "@/api/lookup/lookupRouter";
import { userAddressRouter } from "@/api/userAddress/userAddressRouter";
import { userFavoriteRouter } from "@/api/userFavorite/userFavoriteRouter";
import { menuBranchRouter } from "@/api/menuBranch/menuBranchRouter";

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

// Public Routes
app.use("/health-check", healthCheckRouter);

// Authentication routes (public)
app.use("/api/v1/auth", authRouter);

// Swagger UI 
app.use("/docs", openAPIRouter);

// Protected API Routes - Original APIs
app.use("/api/v1/users", apiKeyAuth, userRouter);
app.use("/api/v1/menu-items", apiKeyAuth, menuItemRouter);
app.use("/api/v1/orders", apiKeyAuth, orderRouter);
app.use("/api/v1/reservations", apiKeyAuth, reservationRouter);
app.use("/api/v1/lookup", apiKeyAuth, lookupRouter);

// User-specific routes (can be nested under users or separate)
app.use("/api/v1", apiKeyAuth, userAddressRouter);
app.use("/api/v1", apiKeyAuth, userFavoriteRouter);

// Menu-branch relationship routes
app.use("/api/v1/menu-branch", apiKeyAuth, menuBranchRouter);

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

// Error handlers
app.use(errorHandler());

export { app, logger };
