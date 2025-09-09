import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CancelOrderSchema,
  CompleteOrderSchema,
  CreateOrderInputSchema,
  CreateOrderSchema,
  GetOrderSchema,
  GetUserOrdersSchema,
  OrderSchema,
  OrderWithItemsSchema,
  ReorderSchema,
  SearchOrdersSchema,
  UpdateOrderInputSchema,
  UpdateOrderSchema
} from "@/api/order/orderModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { orderController } from "./orderController";

export const orderRegistry = new OpenAPIRegistry();
export const orderRouter: Router = express.Router();

// Register schemas
orderRegistry.register("Order", OrderSchema);
orderRegistry.register("OrderWithItems", OrderWithItemsSchema);

// POST /orders - Create new order
orderRegistry.registerPath({
  method: "post",
  path: "/api/v1/orders",
  tags: ["Order"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateOrderInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "Order created successfully", 201),
});

orderRouter.post("/", validateRequest(CreateOrderSchema), orderController.createOrder);

// GET /orders/search - Search orders
orderRegistry.registerPath({
  method: "get",
  path: "/api/v1/orders/search",
  tags: ["Order"],
  request: {
    query: SearchOrdersSchema.shape.query,
  },
  responses: createApiResponse(z.array(OrderWithItemsSchema), "Success"),
});

orderRouter.get("/search", validateRequest(SearchOrdersSchema), orderController.searchOrders);

// GET /orders/user/:userGuid - Get orders for user
orderRegistry.registerPath({
  method: "get",
  path: "/api/v1/orders/user/{userGuid}",
  tags: ["Order"],
  request: {
    params: GetUserOrdersSchema.shape.params,
    query: GetUserOrdersSchema.shape.query,
  },
  responses: createApiResponse(z.array(OrderWithItemsSchema), "Success"),
});

orderRouter.get("/user/:userGuid", validateRequest(GetUserOrdersSchema), orderController.getUserOrders);

// GET /orders/:guid - Get order by GUID
orderRegistry.registerPath({
  method: "get",
  path: "/api/v1/orders/{guid}",
  tags: ["Order"],
  request: { params: GetOrderSchema.shape.params },
  responses: createApiResponse(OrderWithItemsSchema, "Success"),
});

orderRouter.get("/:guid", validateRequest(GetOrderSchema), orderController.getOrder);

// PUT /orders/:guid - Update order status
orderRegistry.registerPath({
  method: "put",
  path: "/api/v1/orders/{guid}",
  tags: ["Order"],
  request: {
    params: UpdateOrderSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateOrderInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Order updated successfully"),
});

orderRouter.put("/:guid", validateRequest(UpdateOrderSchema), orderController.updateOrderStatus);

// POST /orders/:guid/cancel - Cancel order
orderRegistry.registerPath({
  method: "post",
  path: "/api/v1/orders/{guid}/cancel",
  tags: ["Order"],
  request: {
    params: CancelOrderSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: CancelOrderSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Order cancelled successfully"),
});

orderRouter.post("/:guid/cancel", validateRequest(CancelOrderSchema), orderController.cancelOrder);

// POST /orders/:guid/complete - Complete order
orderRegistry.registerPath({
  method: "post",
  path: "/api/v1/orders/{guid}/complete",
  tags: ["Order"],
  request: { params: CompleteOrderSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Order completed successfully"),
});

orderRouter.post("/:guid/complete", validateRequest(CompleteOrderSchema), orderController.completeOrder);

// POST /orders/:guid/reorder - Reorder from existing order
orderRegistry.registerPath({
  method: "post",
  path: "/api/v1/orders/{guid}/reorder",
  tags: ["Order"],
  request: {
    params: ReorderSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: ReorderSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "Order reordered successfully", 201),
});

orderRouter.post("/:guid/reorder", validateRequest(ReorderSchema), orderController.reorder);