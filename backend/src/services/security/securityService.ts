import bcrypt from 'bcryptjs';
import { dbRequest } from '@/utils/database/sql';
import { ExpectedReturn } from '@/utils/database/types';
import { generateToken } from '@/utils/jwt';
import { LoginRequest, UserAccountFromDB } from './securityTypes';

class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

/**
 * @summary
 * Handles the user login process.
 *
 * @param {LoginRequest} params - The login request parameters.
 * @returns {Promise<{ token: string; expiresIn: string }>} The generated JWT and its expiration.
 * @throws {AuthenticationError} If authentication fails for any reason.
 */
export async function login(params: LoginRequest): Promise<{ token: string; expiresIn: string }> {
  // For this public-facing feature, we assume a default account (idAccount = 1).
  // In a real multi-tenant app, this would be determined from the domain or other context.
  const idAccount = 1;

  // 1. Fetch user by email
  const user = (await dbRequest(
    '[security].[spUserAccountGetByEmail]',
    { idAccount, email: params.email },
    ExpectedReturn.Single
  )) as UserAccountFromDB | null;

  if (!user) {
    // Security: Do not reveal if the email exists or not.
    throw new AuthenticationError('Invalid email or password.');
  }

  // 2. Check for account lockout
  if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) {
    const now = new Date().getTime();
    const lockoutTime = new Date(user.lockoutEnd).getTime();
    const minutesRemaining = Math.ceil((lockoutTime - now) / 60000);
    throw new AuthenticationError(
      `Account is locked. Please try again in ${minutesRemaining} minutes.`
    );
  }

  // 3. Compare password
  const isPasswordValid = await bcrypt.compare(params.password, user.passwordHash);

  if (!isPasswordValid) {
    // 4a. Handle incorrect password: record failed attempt
    await dbRequest('[security].[spUserAccountLoginAttempt]', {
      idUserAccount: user.idUserAccount,
    });
    const remainingAttempts = 5 - (user.failedLoginAttempts + 1);
    if (remainingAttempts <= 0) {
      throw new AuthenticationError(
        'Invalid email or password. Your account has been locked for 15 minutes.'
      );
    }
    throw new AuthenticationError(
      `Invalid email or password. You have ${remainingAttempts} attempts remaining.`
    );
  }

  // 4b. Handle successful login: reset failed attempts and generate token
  await dbRequest('[security].[spUserAccountLoginSuccess]', { idUserAccount: user.idUserAccount });

  // 5. Generate JWT
  const { token, expiresIn, expiresAt } = generateToken(
    { userId: user.idUserAccount, accountId: user.idAccount },
    params.rememberMe
  );

  // 6. Create a session record
  await dbRequest(
    '[security].[spUserSessionCreate]',
    {
      idUserAccount: user.idUserAccount,
      idAccount: user.idAccount,
      token,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      dateExpires: expiresAt,
    },
    ExpectedReturn.Single
  );

  return { token, expiresIn };
}
