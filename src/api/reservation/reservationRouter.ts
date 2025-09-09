import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";

import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import {
  CancelReservationSchema,
  CheckInReservationSchema,
  CompleteReservationSchema,
  CreateReservationInputSchema,
  CreateReservationSchema,
  GetAvailableTimeSlotsSchema,
  GetReservationByQRSchema,
  GetReservationSchema,
  GetTableAvailabilitySchema,
  GetUserReservationsSchema,
  ReservationSchema,
  ReservationWithDetailsSchema,
  SearchReservationsSchema,
  TableAvailabilitySchema,
  TimeSlotSchema,
  UpdateReservationInputSchema,
  UpdateReservationSchema,
} from "@/api/reservation/reservationModel";
import { validateRequest } from "@/common/utils/httpHandlers";
import { reservationController } from "./reservationController";

export const reservationRegistry = new OpenAPIRegistry();
export const reservationRouter: Router = express.Router();

// Register schemas
reservationRegistry.register("Reservation", ReservationSchema);
reservationRegistry.register("ReservationWithDetails", ReservationWithDetailsSchema);
reservationRegistry.register("TableAvailability", TableAvailabilitySchema);
reservationRegistry.register("TimeSlot", TimeSlotSchema);

// POST /reservations - Create new reservation
reservationRegistry.registerPath({
  method: "post",
  path: "/api/v1/reservations",
  tags: ["Reservation"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: CreateReservationInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ guid: z.string() }), "Reservation created successfully", 201),
});

reservationRouter.post("/", validateRequest(CreateReservationSchema), reservationController.createReservation);

// GET /reservations/search - Search reservations
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/search",
  tags: ["Reservation"],
  request: {
    query: SearchReservationsSchema.shape.query,
  },
  responses: createApiResponse(z.array(ReservationWithDetailsSchema), "Success"),
});

reservationRouter.get("/search", validateRequest(SearchReservationsSchema), reservationController.searchReservations);

// GET /reservations/user/:userGuid - Get reservations for user
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/user/{userGuid}",
  tags: ["Reservation"],
  request: {
    params: GetUserReservationsSchema.shape.params,
    query: GetUserReservationsSchema.shape.query,
  },
  responses: createApiResponse(z.array(ReservationWithDetailsSchema), "Success"),
});

reservationRouter.get("/user/:userGuid", validateRequest(GetUserReservationsSchema), reservationController.getUserReservations);

// GET /reservations/qr/:qrCode - Get reservation by QR code
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/qr/{qrCode}",
  tags: ["Reservation"],
  request: { params: GetReservationByQRSchema.shape.params },
  responses: createApiResponse(ReservationWithDetailsSchema, "Success"),
});

reservationRouter.get("/qr/:qrCode", validateRequest(GetReservationByQRSchema), reservationController.getReservationByQR);

// GET /reservations/branch/:branchGuid/availability - Get table availability
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/branch/{branchGuid}/availability",
  tags: ["Reservation"],
  request: {
    params: GetTableAvailabilitySchema.shape.params,
    query: GetTableAvailabilitySchema.shape.query,
  },
  responses: createApiResponse(z.array(TableAvailabilitySchema), "Success"),
});

reservationRouter.get("/branch/:branchGuid/availability", validateRequest(GetTableAvailabilitySchema), reservationController.getTableAvailability);

// GET /reservations/branch/:branchGuid/time-slots - Get available time slots
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/branch/{branchGuid}/time-slots",
  tags: ["Reservation"],
  request: {
    params: GetAvailableTimeSlotsSchema.shape.params,
    query: GetAvailableTimeSlotsSchema.shape.query,
  },
  responses: createApiResponse(z.array(TimeSlotSchema), "Success"),
});

reservationRouter.get("/branch/:branchGuid/time-slots", validateRequest(GetAvailableTimeSlotsSchema), reservationController.getAvailableTimeSlots);

// GET /reservations/:guid - Get reservation by GUID
reservationRegistry.registerPath({
  method: "get",
  path: "/api/v1/reservations/{guid}",
  tags: ["Reservation"],
  request: { params: GetReservationSchema.shape.params },
  responses: createApiResponse(ReservationWithDetailsSchema, "Success"),
});

reservationRouter.get("/:guid", validateRequest(GetReservationSchema), reservationController.getReservation);

// PUT /reservations/:guid - Update reservation
reservationRegistry.registerPath({
  method: "put",
  path: "/api/v1/reservations/{guid}",
  tags: ["Reservation"],
  request: {
    params: UpdateReservationSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: UpdateReservationInputSchema,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Reservation updated successfully"),
});

reservationRouter.put("/:guid", validateRequest(UpdateReservationSchema), reservationController.updateReservation);

// POST /reservations/:guid/cancel - Cancel reservation
reservationRegistry.registerPath({
  method: "post",
  path: "/api/v1/reservations/{guid}/cancel",
  tags: ["Reservation"],
  request: {
    params: CancelReservationSchema.shape.params,
    body: {
      content: {
        "application/json": {
          schema: CancelReservationSchema.shape.body,
        },
      },
    },
  },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Reservation cancelled successfully"),
});

reservationRouter.post("/:guid/cancel", validateRequest(CancelReservationSchema), reservationController.cancelReservation);

// POST /reservations/:guid/checkin - Check in reservation
reservationRegistry.registerPath({
  method: "post",
  path: "/api/v1/reservations/{guid}/checkin",
  tags: ["Reservation"],
  request: { params: CheckInReservationSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Reservation checked in successfully"),
});

reservationRouter.post("/:guid/checkin", validateRequest(CheckInReservationSchema), reservationController.checkInReservation);

// POST /reservations/:guid/complete - Complete reservation
reservationRegistry.registerPath({
  method: "post",
  path: "/api/v1/reservations/{guid}/complete",
  tags: ["Reservation"],
  request: { params: CompleteReservationSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Reservation completed successfully"),
});

reservationRouter.post("/:guid/complete", validateRequest(CompleteReservationSchema), reservationController.completeReservation);

// DELETE /reservations/:guid - Delete reservation
reservationRegistry.registerPath({
  method: "delete",
  path: "/api/v1/reservations/{guid}",
  tags: ["Reservation"],
  request: { params: GetReservationSchema.shape.params },
  responses: createApiResponse(z.object({ success: z.boolean() }), "Reservation deleted successfully"),
});

reservationRouter.delete("/:guid", validateRequest(GetReservationSchema), reservationController.deleteReservation);