import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";

import { healthCheckRegistry } from "@/api/healthCheck/healthCheckRouter";
import { userRegistry } from "@/api/user/userRouter";
import { authRegistry } from "@/api/auth/authRouter";
import { userAddressRegistry } from "@/api/userAddress/userAddressRouter";
import { userFavoriteRegistry } from "@/api/userFavorite/userFavoriteRouter";

// New Data Table Registries
import { branchHourRegistry } from "@/api/DtBranchHour/DtBranchHourRouter";
import { branchMenuRegistry } from "@/api/DtBranchMenu/DtBranchMenuRouter";
import { menuRegistry } from "@/api/DtMenu/DtMenuRouter";
import { menuPromoRegistry } from "@/api/DtMenuPromo/DtMenuPromoRouter";
import { orderRegistry as dtOrderRegistry } from "@/api/DtOrder/DtOrderRouter";
import { paymentTransactionRegistry } from "@/api/DtPaymentTransaction/DtPaymentTransactionRouter";
import { categoryRegistry } from "@/api/LtCategory/LtCategoryRouter";
import { generalLookupRegistry } from "@/api/LtGeneralLookup/LtGeneralLookupRouter";
import { generalStatusRegistry } from "@/api/LtGeneralStatus/LtGeneralStatusRouter";
import { DtBranchRegistry } from "@/api/DtBranch/DtBranchRouter";

export function generateOpenAPIDocument() {
  const registry = new OpenAPIRegistry(
    [
      // Original API registries
      healthCheckRegistry,
      userRegistry,
      authRegistry,
      userAddressRegistry,
      userFavoriteRegistry,
      // New Data Table registries
      branchHourRegistry,
      branchMenuRegistry,
      DtBranchRegistry,
      menuRegistry,
      menuPromoRegistry,
      dtOrderRegistry,
      paymentTransactionRegistry,
      categoryRegistry,
      generalLookupRegistry,
      generalStatusRegistry,
    ]
  );

  // Define security schemes
  registry.registerComponent('securitySchemes', 'ApiKeyAuth', {
    type: 'apiKey',
    in: 'header',
    name: 'X-API-Key',
    description: 'API key for authentication'
  });

  registry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'JWT Bearer token for authenticated users'
  });

  registry.registerComponent('securitySchemes', 'guestAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'JWT Bearer token for guest users'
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