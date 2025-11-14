/**
 * @summary
 * Retrieves a user account by email address for a specific tenant account.
 * Includes lockout status and failed attempts for login validation.
 * 
 * @procedure spUserAccountGetByEmail
 * @schema security
 * @type stored-procedure
 * 
 * @parameters
 * @param {INT} idAccount 
 *   - Required: Yes
 *   - Description: The tenant account identifier.
 * @param {NVARCHAR(255)} email
 *   - Required: Yes
 *   - Description: The user's email address.
 * 
 * @returns
 * A single record containing the user's account details if found; otherwise, an empty result set.
 */
CREATE OR ALTER PROCEDURE [security].[spUserAccountGetByEmail]
    @idAccount INT,
    @email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        [usrAcc].[idUserAccount],
        [usrAcc].[idAccount],
        [usrAcc].[email],
        [usrAcc].[passwordHash],
        [usrAcc].[failedLoginAttempts],
        [usrAcc].[lockoutEnd]
    FROM [security].[userAccount] [usrAcc]
    WHERE [usrAcc].[idAccount] = @idAccount
      AND [usrAcc].[email] = @email
      AND [usrAcc].[deleted] = 0;
END;
GO
