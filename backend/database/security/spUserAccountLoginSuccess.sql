/**
 * @summary
 * Resets the failed login attempt counter and lockout status for a user upon a successful login.
 * 
 * @procedure spUserAccountLoginSuccess
 * @schema security
 * @type stored-procedure
 * 
 * @parameters
 * @param {INT} idUserAccount
 *   - Required: Yes
 *   - Description: The identifier of the user account.
 */
CREATE OR ALTER PROCEDURE [security].[spUserAccountLoginSuccess]
    @idUserAccount INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE [security].[userAccount]
    SET
        [failedLoginAttempts] = 0,
        [lockoutEnd] = NULL,
        [dateModified] = GETUTCDATE()
    WHERE [idUserAccount] = @idUserAccount
      AND ([failedLoginAttempts] > 0 OR [lockoutEnd] IS NOT NULL);
END;
GO
