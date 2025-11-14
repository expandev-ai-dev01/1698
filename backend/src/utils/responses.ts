/**
 * @summary Creates a standardized success response object.
 * @template T
 * @param {T} data - The payload to be included in the response.
 * @param {object} [metadata] - Optional metadata (e.g., for pagination).
 * @returns {{ success: true; data: T; metadata?: object }}
 */
export function successResponse<T>(data: T, metadata?: object) {
  return {
    success: true,
    data,
    ...(metadata && { metadata }),
  };
}

/**
 * @summary Creates a standardized error response object.
 * @param {string} message - A human-readable error message.
 * @param {string} [code] - An internal error code or token.
 * @param {any} [details] - Additional details about the error (e.g., validation issues).
 * @returns {{ success: false; error: { message: string; code?: string; details?: any } }}
 */
export function errorResponse(message: string, code?: string, details?: any) {
  return {
    success: false,
    error: {
      message,
      ...(code && { code }),
      ...(details && { details }),
    },
  };
}
