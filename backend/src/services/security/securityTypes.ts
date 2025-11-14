import { z } from 'zod';
import { loginSchema } from './securityValidation';

// Type inferred from Zod schema for request validation
export type LoginRequestDTO = z.infer<typeof loginSchema>;

// Type for the service layer, including system-filled data
export interface LoginRequest extends LoginRequestDTO {
  ipAddress: string;
  userAgent: string;
}

// Type representing the user data returned from the database
export interface UserAccountFromDB {
  idUserAccount: number;
  idAccount: number;
  email: string;
  passwordHash: string;
  failedLoginAttempts: number;
  lockoutEnd: string | null; // SQL Server DATETIME2 is returned as a string
}

// Type for the JWT payload
export interface JwtPayload {
  userId: number;
  accountId: number;
}
