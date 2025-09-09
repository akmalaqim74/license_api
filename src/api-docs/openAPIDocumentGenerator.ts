import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";

import { healthCheckRegistry } from "@/api/healthCheck/healthCheckRouter";
import { userRegistry } from "@/api/user/userRouter";
import { branchRegistry } from "@/api/branch/branchRouter";
import { menuItemRegistry } from "@/api/menuItem/menuItemRouter";
import { orderRegistry } from "@/api/order/orderRouter";
import { authRegistry } from "@/api/auth/authRouter";
import { reservationRegistry } from "@/api/reservation/reservationRouter";
import { lookupRegistry } from "@/api/lookup/lookupRouter";
import { userAddressRegistry } from "@/api/userAddress/userAddressRouter";
import { userFavoriteRegistry } from "@/api/userFavorite/userFavoriteRouter";

export function generateOpenAPIDocument() {
  const registry = new OpenAPIRegistry(
    [
      healthCheckRegistry,
      userRegistry,
      branchRegistry,
      menuItemRegistry,
      orderRegistry,
      authRegistry,
      reservationRegistry,
      lookupRegistry,
      userAddressRegistry,
      userFavoriteRegistry,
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