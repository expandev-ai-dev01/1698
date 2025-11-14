import jwt from 'jsonwebtoken';
import { config } from '@/config';
import { JwtPayload } from '@/services/security/securityTypes';

/**
 * @summary
 * Generates a JSON Web Token (JWT).
 *
 * @param {JwtPayload} payload - The data to include in the token.
 * @param {boolean} [rememberMe=false] - If true, a long-lived token is generated.
 * @returns {{ token: string; expiresIn: string; expiresAt: Date }}
 */
export function generateToken(payload: JwtPayload, rememberMe: boolean = false) {
  const expiresIn = rememberMe ? config.jwt.rememberMeExpiresIn : config.jwt.expiresIn;

  const token = jwt.sign(payload, config.jwt.secret, {
    expiresIn,
  });

  // Calculate the expiration date
  const decoded = jwt.decode(token) as { exp: number };
  const expiresAt = new Date(decoded.exp * 1000);

  return { token, expiresIn, expiresAt };
}

/**
 * @summary
 * Verifies a JSON Web Token (JWT).
 *
 * @param {string} token - The JWT to verify.
 * @returns {JwtPayload | null} The decoded payload if the token is valid, otherwise null.
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}
