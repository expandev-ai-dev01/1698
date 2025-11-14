import { Request, Response } from 'express';
import { errorResponse } from '@/utils/responses';

/**
 * @summary
 * Middleware to handle requests for routes that do not exist (404).
 *
 * @param {Request} req - The Express request object.
 * @param {Response} res - The Express response object.
 */
export function notFoundMiddleware(req: Request, res: Response): void {
  res
    .status(404)
    .json(errorResponse(`Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND'));
}
