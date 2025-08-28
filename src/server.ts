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

//private router
// TODO: Uncomment these imports as you create the corresponding router files
// import { partnersRouter } from "./api/partners/partnerRouter";
// import { companyRouter } from "./api/companies/companyRouter";
// import { productRouter } from "./api/products/productRouter";
// import { authRouter } from "@/api/auth/authRouter";
// import { userRouter } from "@/api/user/userRouter";
// import { productCategoryRouter } from "./api/products/Product_Category/Product_CategoryRouter";
// import { subProductCategoryRouter } from "./api/products/Sub_Product_Category/Sub_Product_CategoryRouter"
// import { ProductPropertiesRouter } from "./api/products/Product_Properties/Product_PropertiesRouter";
// import { businessProductRouter } from "./api/products/Business_Product/Business_ProductRouter";
// import { businessRouter } from "./api/business/businessRouter"
// import { imageRouter } from "./api/Images/ImageRouter"
// import { specialRouter } from "./api/specialEvent/SpecialEventRouter";
// import { analyticsAdminRouter } from "./api/analytic/analyticsAdmin/AnalyticsAdminRouter";
// import { BusinessProductPropertyRouter } from "./api/products/Business_Product/Business_Product_Property/BusinessProductPropertyRouter";
// import { commentRouter } from "./api/review/Comment/CommentRouter";
// import { ratingRouter } from "./api/review/Rating/RatingRouter";

//public router
// import { openAPIRouter } from "@/api-docs/openAPIRouter";
import { healthCheckRouter } from "@/api/healthCheck/healthCheckRouter";
// import { userInteractionRouter } from "./api/user_interaction/User_InteractionRouter";
// import { analyticsRouter } from "./api/analytic/analytic_Router";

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

// TODO: Uncomment these routes as you create the corresponding router files
//lookup-router
// app.use("/api/v1/SubProductCategory", subProductCategoryRouter);
// app.use("/api/v1/ProductCategory", productCategoryRouter);
// app.use("/api/v1/product-properties", ProductPropertiesRouter);

// data-router
// app.use("/api/v1/user", apiKeyAuth, userRouter);
// app.use("/api/v1/image", apiKeyAuth, imageRouter);
// app.use("/api/v1/auth", apiKeyAuth, authRouter);
// app.use("/api/v1/partner", apiKeyAuth, partnersRouter);
// app.use("/api/v1/company", apiKeyAuth, companyRouter);
// app.use("/api/v1/product", apiKeyAuth, productRouter);
// app.use("/api/v1/BusinessProduct", businessProductRouter);
// app.use("/api/v1/business", businessRouter);
// app.use("/api/v1/log", apiKeyAuth, userInteractionRouter);
// app.use("/api/v1/analytics", analyticsRouter);
// app.use("/api/v1/Special", apiKeyAuth, specialRouter);
// app.use("/api/v1/business-product-property", apiKeyAuth, BusinessProductPropertyRouter);
// app.use("/api/v1/analytics/admin", analyticsAdminRouter);
// app.use("/api/v1/ratings", ratingRouter);
// app.use("/api/v1/comments", commentRouter);

// Swagger UI - temporarily disabled until routers are created
// app.use(openAPIRouter);

// Error handlers
app.use(errorHandler());

export { app, logger };
