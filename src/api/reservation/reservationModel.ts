import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// Base schema for reservation data aligned with dt_reservation table
const ReservationBaseSchema = z.object({
  userGuid: z.string().uuid().optional().nullable(),
  branchGuid: z.string().uuid("Branch ID is required"),
  branchTableGuid: z.string().uuid("Table ID is required"),
  customerName: z.string().min(1, "Customer name is required"),
  customerPhone: z.string().min(10, "Customer phone is required"),
  customerEmail: z.string().email().optional().nullable(),
  partySize: z.number().min(1, "Party size must be at least 1").max(20, "Party size cannot exceed 20"),
  reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  reservationTime: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
  durationMinutes: z.number().min(30).max(480).default(120),
  statusId: z.number().optional().nullable(),
  specialRequests: z.string().optional().nullable(),
  checkedInAt: z.date().optional().nullable(),
  completedAt: z.date().optional().nullable(),
  cancelledAt: z.date().optional().nullable(),
  cancellationReason: z.string().optional().nullable(),
});

// Complete Reservation schema with all fields
export const ReservationSchema = ReservationBaseSchema.extend({
  guid: z.string().uuid("Invalid reservation ID format"),
  reservationNumber: z.string().min(1, "Reservation number is required"),
  qrCode: z.string().min(1, "QR code is required"),
  createdAt: z.date().describe("Creation timestamp"),
  updatedAt: z.date().describe("Last update timestamp"),
  isDeleted: z.boolean().default(false),
});

// Reservation with branch and table details
export const ReservationWithDetailsSchema = ReservationSchema.extend({
  branch: z.object({
    name: z.string(),
    address: z.string(),
    phoneNumber: z.string(),
    city: z.string(),
  }).optional(),
  table: z.object({
    tableNumber: z.string(),
    capacity: z.number(),
  }).optional(),
});

// Table availability response
export const TableAvailabilitySchema = z.object({
  branchTableGuid: z.string().uuid(),
  tableNumber: z.string(),
  capacity: z.number(),
  available: z.boolean(),
  nextAvailableSlot: z.string().optional().nullable(),
});

export type Reservation = z.infer<typeof ReservationSchema>;
export type ReservationWithDetails = z.infer<typeof ReservationWithDetailsSchema>;
export type TableAvailability = z.infer<typeof TableAvailabilitySchema>;

// Input validation for GET /reservations/:guid endpoint
export const GetReservationSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid reservation ID format")
  }),
});

// Input validation for GET /reservations/user/:userGuid endpoint
export const GetUserReservationsSchema = z.object({
  params: z.object({
    userGuid: z.string().uuid("Invalid user ID format")
  }),
  query: z.object({
    status: z.string().optional(),
    fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    branchGuid: z.string().uuid().optional(),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("20"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
  }),
});

// Input validation for GET /reservations/branch/:branchGuid/availability endpoint
export const GetTableAvailabilitySchema = z.object({
  params: z.object({
    branchGuid: z.string().uuid("Invalid branch ID format")
  }),
  query: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
    partySize: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(20)),
    duration: z.string().transform(val => parseInt(val)).pipe(z.number().min(30).max(480)).optional().default("120"),
  }),
});

// Input validation for POST /reservations endpoint
export const CreateReservationInputSchema = ReservationBaseSchema.pick({
  userGuid: true,
  branchGuid: true,
  branchTableGuid: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  partySize: true,
  reservationDate: true,
  reservationTime: true,
  durationMinutes: true,
  specialRequests: true,
});

export const CreateReservationSchema = z.object({
  body: CreateReservationInputSchema,
});

// Input validation for PUT /reservations/:guid endpoint
export const UpdateReservationInputSchema = z.object({
  branchTableGuid: z.string().uuid().optional(),
  customerName: z.string().min(1).optional(),
  customerPhone: z.string().min(10).optional(),
  customerEmail: z.string().email().optional().nullable(),
  partySize: z.number().min(1).max(20).optional(),
  reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  reservationTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  durationMinutes: z.number().min(30).max(480).optional(),
  specialRequests: z.string().optional().nullable(),
  statusId: z.number().optional(),
});

export const UpdateReservationSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid reservation ID format")
  }),
  body: UpdateReservationInputSchema,
});

// Input validation for POST /reservations/:guid/cancel endpoint
export const CancelReservationSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid reservation ID format")
  }),
  body: z.object({
    cancellationReason: z.string().min(1, "Cancellation reason is required"),
  }),
});

// Input validation for POST /reservations/:guid/checkin endpoint
export const CheckInReservationSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid reservation ID format")
  }),
});

// Input validation for POST /reservations/:guid/complete endpoint
export const CompleteReservationSchema = z.object({
  params: z.object({
    guid: z.string().uuid("Invalid reservation ID format")
  }),
});

// Input validation for GET /reservations/qr/:qrCode endpoint
export const GetReservationByQRSchema = z.object({
  params: z.object({
    qrCode: z.string().min(1, "QR code is required")
  }),
});

// Search reservations schema
export const SearchReservationsSchema = z.object({
  query: z.object({
    branchGuid: z.string().uuid().optional(),
    userGuid: z.string().uuid().optional(),
    reservationNumber: z.string().optional(),
    customerPhone: z.string().optional(),
    status: z.string().optional(),
    fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    sortBy: z.enum(["createdAt", "reservationDate", "reservationTime", "reservationNumber"]).optional().default("reservationDate"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("asc"),
    limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("20"),
    offset: z.string().transform(val => parseInt(val)).pipe(z.number().min(0)).optional().default("0"),
  }),
});

// Get available time slots schema
export const GetAvailableTimeSlotsSchema = z.object({
  params: z.object({
    branchGuid: z.string().uuid("Invalid branch ID format")
  }),
  query: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
    partySize: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(20)),
    duration: z.string().transform(val => parseInt(val)).pipe(z.number().min(30).max(480)).optional().default("120"),
  }),
});

// Time slot response schema
export const TimeSlotSchema = z.object({
  time: z.string().regex(/^\d{2}:\d{2}$/),
  available: z.boolean(),
  availableTables: z.array(z.object({
    branchTableGuid: z.string().uuid(),
    tableNumber: z.string(),
    capacity: z.number(),
  })),
});