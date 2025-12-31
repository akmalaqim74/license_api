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
import { licenseRouter } from "@/api/license/LicenseRouter";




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
app.use("/api/v1/license", licenseRouter);




// Error handl
app.use(errorHandler());

export { app, logger };
