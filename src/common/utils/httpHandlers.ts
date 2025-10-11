import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { z, type ZodError, type ZodSchema } from "zod";
import { ServiceResponse } from "@/common/models/serviceResponse";

/**
 * Interface for formatted validation errors
 */
interface ValidationError {
  field: string;
  message: string;
}

/**
 * Handles sending a ServiceResponse object as an HTTP response.
 * @param serviceResponse - The ServiceResponse object to send.
 * @param response - The Express Response object.
 * @param headers - Optional headers to include in the response.
 */
export const handleServiceResponse = (
  serviceResponse: ServiceResponse<any>,
  response: Response,
  headers?: Record<string, string>
) => {
  if (headers) {
    response.set(headers);
  }
  response.status(serviceResponse.statusCode).send(serviceResponse);
};

/**
 * Formats Zod validation errors into a structured array of error messages.
 * @param zodError - The ZodError object.
 * @returns An array of error messages with field paths and messages.
 */
const formatZodErrors = (zodError: ZodError): ValidationError[] => {
  return zodError.errors.map((error) => ({
    field: error.path.join("."),
    message: error.message,
  }));
};

/**
 * Type guard to check if an object is a Zod object schema
 */
const isZodObject = (schema: ZodSchema): schema is z.ZodObject<any> => {
  return schema instanceof z.ZodObject;
};

/**
 * Middleware to validate incoming requests using a Zod schema.
 * @param schema - The Zod schema to validate against.
 * @returns An Express middleware function.
 */
export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      let validationTarget: Record<string, unknown> = {};

      if (isZodObject(schema)) {
        // Check if the schema has these properties defined
        const schemaShape = Object.keys(schema._def.shape());

        if (schemaShape.includes('body')) validationTarget.body = req.body;
        if (schemaShape.includes('query')) validationTarget.query = req.query;
        if (schemaShape.includes('params')) validationTarget.params = req.params;

        // If no wrapper properties found, validate req.body directly
        if (Object.keys(validationTarget).length === 0) {
          validationTarget = req.body;
        }
      } else {
        // If it's not an object schema, validate just the body
        validationTarget = req.body;
      }

      const validated = schema.parse(validationTarget);

      // Update request with validated data
      if (typeof validated === 'object' && validated !== null) {
        if ('body' in validated) req.body = validated.body;
        if ('query' in validated) req.query = validated.query;
        if ('params' in validated) req.params = validated.params;

        // If validated data doesn't have wrapper properties, it's the body itself
        if (!('body' in validated) && !('query' in validated) && !('params' in validated)) {
          req.body = validated;
        }
      }

      next();
    } catch (err) {
      if (err instanceof Error && "errors" in err) {
        const zodError = err as ZodError;
        const formattedErrors = formatZodErrors(zodError);

        console.error("Validation Errors:", formattedErrors);

        const errorResponse = ServiceResponse.failure(
          "Invalid input data",
          formattedErrors,
          StatusCodes.BAD_REQUEST
        );
        handleServiceResponse(errorResponse, res);
        return;
      }

      const unexpectedErrorResponse = ServiceResponse.failure(
        "An unexpected error occurred",
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
      handleServiceResponse(unexpectedErrorResponse, res);
    }
  };
};