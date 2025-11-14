import { Request, Response, NextFunction } from 'express';
import { loginSchema } from '@/services/security/securityValidation';
import { login } from '@/services/security/securityService';
import { successResponse, errorResponse } from '@/utils/responses';
import { ZodError } from 'zod';

/**
 * @api {post} /external/security/login User Login
 * @apiName UserLogin
 * @apiGroup Security
 * @apiVersion 1.0.0
 *
 * @apiDescription Authenticates a user and returns a session token.
 *
 * @apiBody {String} email User's email address.
 * @apiBody {String} password User's password.
 * @apiBody {Boolean} [rememberMe] If true, the session will last for 30 days.
 *
 * @apiSuccess {Object} data The login response data.
 * @apiSuccess {String} data.token The JWT for the session.
 * @apiSuccess {String} data.expiresIn The token's expiration time.
 *
 * @apiError {String} ValidationError Invalid parameters provided.
 * @apiError {String} AuthenticationError Invalid credentials, account locked, or other auth failures.
 * @apiError {String} ServerError Internal server error.
 */
export async function postHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // 1. Validate request body
    const validatedBody = loginSchema.parse(req.body);

    // 2. Extract IP and User-Agent for session tracking
    const ipAddress =
      (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // 3. Call the login service
    const result = await login({
      ...validatedBody,
      ipAddress,
      userAgent,
    });

    // 4. Send success response
    res.status(200).json(successResponse(result));
  } catch (error: any) {
    // Handle Zod validation errors
    if (error instanceof ZodError) {
      res.status(400).json(errorResponse('Invalid input', 'VALIDATION_ERROR', error.issues));
      return;
    }

    // Handle custom application errors from the service layer
    if (error.name === 'AuthenticationError') {
      res.status(401).json(errorResponse(error.message, 'AUTHENTICATION_ERROR'));
      return;
    }

    if (error.number === 51000 && error.message === 'MaxSessionsReached') {
      res
        .status(403)
        .json(
          errorResponse(
            'You have reached the maximum number of active sessions.',
            'MAX_SESSIONS_REACHED'
          )
        );
      return;
    }

    // Pass other errors to the generic error handler
    next(error);
  }
}
