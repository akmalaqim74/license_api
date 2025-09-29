import type { ErrorRequestHandler, RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "@/common/models/serviceResponse";

const unexpectedRequest: RequestHandler = (_req, res) => {
  const errorResponse = ServiceResponse.failure(
    "Resource not found",
    null,
    StatusCodes.NOT_FOUND
  );
  res.status(StatusCodes.NOT_FOUND).json(errorResponse);
};

const addErrorToRequestLog: ErrorRequestHandler = (err, req, res, next) => {
  console.error(`Error in ${req.method} ${req.path}:`, err);
  res.locals.err = err;
  
  // If headers haven't been sent yet, send error response
  if (!res.headersSent) {
    // Check if it's a ServiceResponse error thrown from validation
    if (err && typeof err === 'object' && 'success' in err && 'statusCode' in err) {
      return res.status(err.statusCode).json(err);
    }
    
    // Default error response
    const errorResponse = ServiceResponse.failure(
      "Internal server error",
      null,
      StatusCodes.INTERNAL_SERVER_ERROR
    );
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(errorResponse);
  }
  
  next(err);
};

export default () => [addErrorToRequestLog, unexpectedRequest];
