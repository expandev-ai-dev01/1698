/**
 * @summary
 * Records a failed login attempt for a user. Increments the failure counter and
 * locks the account if the number of attempts exceeds the defined threshold.
 * 
 * @procedure spUserAccountLoginAttempt
 * @schema security
 * @type stored-procedure
 * 
 * @parameters
 * @param {INT} idUserAccount
 *   - Required: Yes
 *   - Description: The identifier of the user account.
 * 
 * @returns
 * The updated number of failed attempts and the lockout end time.
 */
CREATE OR ALTER PROCEDURE [security].[spUserAccountLoginAttempt]
    @idUserAccount INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @maxAttempts INT = 5;
    DECLARE @lockoutMinutes INT = 15;
    DECLARE @newFailedAttempts INT;

    UPDATE [security].[userAccount]
    SET
        [failedLoginAttempts] = [failedLoginAttempts] + 1,
        [lockoutEnd] = CASE
            WHEN ([failedLoginAttempts] + 1) >= @maxAttempts THEN DATEADD(MINUTE, @lockoutMinutes, GETUTCDATE())
            ELSE [lockoutEnd]
        END,
        [dateModified] = GETUTCDATE()
    WHERE [idUserAccount] = @idUserAccount;

    SELECT
        [failedLoginAttempts],
        [lockoutEnd]
    FROM [security].[userAccount]
    WHERE [idUserAccount] = @idUserAccount;
END;
GO
