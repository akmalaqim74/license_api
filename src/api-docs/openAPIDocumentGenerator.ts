import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";

import { healthCheckRegistry } from "@/api/healthCheck/healthCheckRouter";
// TODO: Uncomment these imports as you create the corresponding router files
// import { userRegistry } from "@/api/user/userRouter";
// import { authRegistry } from "@/api/auth/authRouter";
// import { partnersRegistry } from "@/api/partners/partnerRouter";
// import { businessRegistry } from "@/api/business/businessRouter";
// import { productRegistry } from "@/api/products/productRouter";
// import { companyRegistry } from "@/api/companies/companyRouter";
// import { SubProductCategoryRegistry } from "@/api/products/Sub_Product_Category/Sub_Product_CategoryRouter"
// import { productCategoryRegistry } from "@/api/products/Product_Category/Product_CategoryRouter";
// import { ProductPropertiesRegistry } from "@/api/products/Product_Properties/Product_PropertiesRouter";
// import { analyticsRegistry } from "@/api/analytic/analytic_Router";
// import { userInteractionRegistry } from "@/api/user_interaction/User_InteractionRouter";
// import { businessProductRegistry } from "@/api/products/Business_Product/Business_ProductRouter";
// import { BusinessProductPropertyRegistry } from "@/api/products/Business_Product/Business_Product_Property/BusinessProductPropertyRouter";
// import { specialRegistry } from "@/api/specialEvent/SpecialEventRouter";
// import { analyticsAdminRegistry } from "@/api/analytic/analyticsAdmin/AnalyticsAdminRouter";
// import { imageRegistry } from "@/api/Images/ImageRouter";
// import { ratingRegistry } from "@/api/review/Rating/RatingRouter";
// import { commentRegistry } from "@/api/review/Comment/CommentRouter";
export function generateOpenAPIDocument() {
  const registry = new OpenAPIRegistry(
    [
      healthCheckRegistry,
      userRegistry,
      authRegistry,
      imageRegistry,
      productRegistry,
      companyRegistry,
      businessRegistry,
      SubProductCategoryRegistry,
      productCategoryRegistry,
      ProductPropertiesRegistry,
      businessProductRegistry,
      analyticsRegistry,
      userInteractionRegistry,
      BusinessProductPropertyRegistry,
      specialRegistry,
      analyticsAdminRegistry,
      commentRegistry,
      ratingRegistry
    ]
  );

  // Define API key security scheme
  registry.registerComponent('securitySchemes', 'ApiKeyAuth', {
    type: 'apiKey',
    in: 'header',
    name: 'X-API-Key',
    description: 'API key for authentication'
  });

  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: "3.0.0",
    info: {
      version: "1.0.0",
      title: "Swagger API"
    },
    externalDocs: {
      description: "View the raw OpenAPI Specification in JSON format",
      url: "/swagger.json",
    },
    // Apply security globally to all endpoints
    security: [
      {
        ApiKeyAuth: []
      }
    ],
  });
}