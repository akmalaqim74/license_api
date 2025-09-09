import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Order item customization schema
const OrderItemCustomizationSchema = z.object({
  optionId: z.string(),
  optionName: z.string(),
  selections: z.array(z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
  })),
});

// Order item schema
const OrderItemSchema = z.object({
  menuItemGuid: z.string().uuid("Invalid menu item ID format"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0, "Unit price must be non-negative"),
  totalPrice: z.number().min(0, "Total price must be non-negative"),
  customizationData: z.array(OrderItemCustomizationSchema).optional().default([]),
  specialInstructions: z.string().optional().nullable(),
});

// Base schema for order data aligned with dt_order table
const OrderBaseSchema = z.object({
  userGuid: z.string().uuid().optional().nullable(),
  branchGuid: z.string().uuid("Branch ID is required"),
  branchTableGuid: z.string().uuid().optional().nullable(),
  orderType: z.enum(["pickup", "dine-in"]),
  statusId: z.number().optional().nullable(),
  subtotal: z.number().min(0, "Subtotal must be non-negative"),
  taxAmount: z.number().min(0, "Tax amount must be non-negative"),
  totalAmount: z.number().min(0, "Total amount must be non-negative"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentStatus: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).default("pending"),
  paymentId: z.string().optional().nullable(),
  customerName: z.string().min(1, "Customer name is required"),
  customerPhone: z.string().min(10, "Customer phone is required"),
  customerEmail: z.string().email().optional().nullable(),
  pickupTime: z.date().optional().nullable(),
  specialInstructions: z.string().optional().nullable(),
  estimatedReadyTime: z.date().optional().nullable(),
  actualReadyTime: z.date().optional().nullable(),
  completedAt: z.date().optional().nullable(),
  cancelledAt: z.date().optional().nullable(),
  cancellationReason: z.string().optional().nullable(),
});

// Complete Order schema with all fields
export const OrderSchema = OrderBaseSchema.extend({
  guid: z.string().uuid("Invalid order ID format"),
  orderNumber: z.string().min(1, "Order number is required"),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

// Order with items schema
export const OrderWithItemsSchema = OrderSchema.extend({
  items: z.array(z.object({
    guid: z.string().uuid(),
    menuItemGuid: z.string().uuid(),
    quantity: z.number(),
    unitPrice: z.number(),
    totalPrice: z.number(),
    customizationData: z.array(OrderItemCustomizationSchema).optional(),
    specialInstructions: z.string().optional().nullable(),
    menuItem: z.object({
      name: z.string(),
      images: z.array(z.string()),
      preparationTime: z.number(),
    }).optional(),
  })),
});

export type Order = z.infer<typeof OrderSchema>;
export type OrderWithItems = z.infer<typeof OrderWithItemsSchema>;
export type OrderItem = z.infer<typeof OrderItemSchema>;

// Input validation for GET /orders/:guid endpoint
export const GetOrderSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid order ID format")
  }),
});

// Input validation for GET /orders/user/:userGuid endpoint
export const GetUserOrdersSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  query: z.object({
    status: z.string().optional(),
    orderType: z.enum(["pickup", "dine-in"]).optional(),
    fromDate: z.string().datetime().optional(),
    toDate: z.string().datetime().optional(),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("20"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
  }),
});

// Input validation for POST /orders endpoint
export const CreateOrderInputSchema = z.object({
  userGuid: z.string().uuid().optional().nullable(),
  branchGuid: z.string().uuid("Branch ID is required"),
  branchTableGuid: z.string().uuid().optional().nullable(),
  orderType: z.enum(["pickup", "dine-in"]),
  customerName: z.string().min(1, "Customer name is required"),
  customerPhone: z.string().min(10, "Customer phone is required"),
  customerEmail: z.string().email().optional().nullable(),
  pickupTime: z.string().datetime().optional().nullable(),
  specialInstructions: z.string().optional().nullable(),
  paymentMethod: z.string().min(1, "Payment method is required"),
  items: z.array(OrderItemSchema).min(1, "At least one item is required"),
});

export const CreateOrderSchema = z.object({
  body: CreateOrderInputSchema,
});

// Input validation for PUT /orders/:guid endpoint
export const UpdateOrderInputSchema = z.object({
  statusId: z.number().optional(),
  paymentStatus: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).optional(),
  paymentId: z.string().optional().nullable(),
  estimatedReadyTime: z.string().datetime().optional().nullable(),
  actualReadyTime: z.string().datetime().optional().nullable(),
  specialInstructions: z.string().optional().nullable(),
});

export const UpdateOrderSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid order ID format")
  }),
  body: UpdateOrderInputSchema,
});

// Input validation for POST /orders/:guid/cancel endpoint
export const CancelOrderSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid order ID format")
  }),
  body: z.object({
    cancellationReason: z.string().min(1, "Cancellation reason is required"),
  }),
});

// Input validation for POST /orders/:guid/complete endpoint
export const CompleteOrderSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid order ID format")
  }),
});

// Search orders schema
export const SearchOrdersSchema = z.object({
  query: z.object({
    branchGuid: z.string().uuid().optional(),
    userGuid: z.string().uuid().optional(),
    orderNumber: z.string().optional(),
    customerPhone: z.string().optional(),
    orderType: z.enum(["pickup", "dine-in"]).optional(),
    status: z.string().optional(),
    paymentStatus: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).optional(),
    fromDate: z.string().datetime().optional(),
    toDate: z.string().datetime().optional(),
    sortBy: z.enum(["createdAt", "orderNumber", "totalAmount", "estimatedReadyTime"]).optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("20"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
  }),
});

// Reorder schema
export const ReorderSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid order ID format")
  }),
  body: z.object({
    branchGuid: z.string().uuid("Branch ID is required").optional(),
    customerName: z.string().min(1).optional(),
    customerPhone: z.string().min(10).optional(),
    customerEmail: z.string().email().optional().nullable(),
    pickupTime: z.string().datetime().optional().nullable(),
    specialInstructions: z.string().optional().nullable(),
  }),
});