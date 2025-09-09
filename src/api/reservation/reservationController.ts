import type { Request, RequestHandler, Response } from "express";

import { reservationService } from "@/api/reservation/reservationService";
import { handleServiceResponse } from "@/common/utils/httpHandlers";

class ReservationController {
  /**
   * Create a new reservation
   */
  public createReservation: RequestHandler = async (req: Request, res: Response) => {
    const serviceResponse = await reservationService.createReservation(req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a reservation by GUID
   */
  public getReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await reservationService.findById(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get a reservation by QR code
   */
  public getReservationByQR: RequestHandler = async (req: Request, res: Response) => {
    const qrCode = req.params.qrCode;
    const serviceResponse = await reservationService.findByQRCode(qrCode);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get reservations for a user
   */
  public getUserReservations: RequestHandler = async (req: Request, res: Response) => {
    const userGuid = req.params.userGuid;
    const {
      status,
      fromDate,
      toDate,
      branchGuid,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await reservationService.findByUser(userGuid, {
      status,
      fromDate,
      toDate,
      branchGuid,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Search reservations
   */
  public searchReservations: RequestHandler = async (req: Request, res: Response) => {
    const {
      branchGuid,
      userGuid,
      reservationNumber,
      customerPhone,
      status,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
      limit,
      offset
    } = req.query as any;

    const serviceResponse = await reservationService.searchReservations({
      branchGuid,
      userGuid,
      reservationNumber,
      customerPhone,
      status,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Update reservation
   */
  public updateReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await reservationService.updateReservation(guid, req.body);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Cancel reservation
   */
  public cancelReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const { cancellationReason } = req.body;
    const serviceResponse = await reservationService.cancelReservation(guid, cancellationReason);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Check in reservation
   */
  public checkInReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await reservationService.checkInReservation(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Complete reservation
   */
  public completeReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await reservationService.completeReservation(guid);
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get table availability for specific date/time/party size
   */
  public getTableAvailability: RequestHandler = async (req: Request, res: Response) => {
    const branchGuid = req.params.branchGuid;
    const { date, time, partySize, duration } = req.query as any;

    const serviceResponse = await reservationService.getTableAvailability(
      branchGuid,
      date,
      time,
      parseInt(partySize),
      duration ? parseInt(duration) : undefined
    );
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Get available time slots for a specific date and party size
   */
  public getAvailableTimeSlots: RequestHandler = async (req: Request, res: Response) => {
    const branchGuid = req.params.branchGuid;
    const { date, partySize, duration } = req.query as any;

    const serviceResponse = await reservationService.getAvailableTimeSlots(
      branchGuid,
      date,
      parseInt(partySize),
      duration ? parseInt(duration) : undefined
    );
    return handleServiceResponse(serviceResponse, res);
  };

  /**
   * Delete reservation
   */
  public deleteReservation: RequestHandler = async (req: Request, res: Response) => {
    const guid = req.params.guid;
    const serviceResponse = await reservationService.deleteReservation(guid);
    return handleServiceResponse(serviceResponse, res);
  };
}

export const reservationController = new ReservationController();