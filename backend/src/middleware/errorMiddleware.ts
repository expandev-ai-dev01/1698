import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '@/utils/responses';
import { ZodError } from 'zod';

/**
 * @summary
 * Centralized error handling middleware.
 * Catches errors from route handlers and other middleware.
 *
 * @param {Error} err - The error object.
 * @param {Request} _req - The Express request object (unused).
 * @param {Response} res - The Express response object.
 * @param {NextFunction} _next - The next middleware function (unused).
 */
export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(err); // Log the error for debugging purposes

  if (err instanceof ZodError) {
    res.status(400).json(errorResponse('Validation error', 'VALIDATION_ERROR', err.errors));
    return;
  }

  // You can add more specific error types here
  // if (err instanceof CustomError) { ... }

  res.status(500).json(errorResponse('An unexpected error occurred', 'INTERNAL_SERVER_ERROR'));
}
