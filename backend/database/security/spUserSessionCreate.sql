/**
 * @summary
 * Creates a new session record for a user after a successful login.
 * 
 * @procedure spUserSessionCreate
 * @schema security
 * @type stored-procedure
 * 
 * @parameters
 * @param {INT} idUserAccount
 *   - Required: Yes
 *   - Description: The user account identifier.
 * @param {INT} idAccount
 *   - Required: Yes
 *   - Description: The tenant account identifier.
 * @param {NVARCHAR(1024)} token
 *   - Required: Yes
 *   - Description: The JWT session token.
 * @param {NVARCHAR(45)} ipAddress
 *   - Required: Yes
 *   - Description: The IP address of the user.
 * @param {NVARCHAR(500)} userAgent
 *   - Required: Yes
 *   - Description: The user agent string of the client.
 * @param {DATETIME2} dateExpires
 *   - Required: Yes
 *   - Description: The expiration date of the session token.
 * 
 * @returns
 * The ID of the newly created session record.
 */
CREATE OR ALTER PROCEDURE [security].[spUserSessionCreate]
    @idUserAccount INT,
    @idAccount INT,
    @token NVARCHAR(1024),
    @ipAddress NVARCHAR(45),
    @userAgent NVARCHAR(500),
    @dateExpires DATETIME2
AS
BEGIN
    SET NOCOUNT ON;

    -- Business Rule BR-006: Limit to 5 active sessions
    -- This logic is simplified. A more robust solution might involve a scheduled job
    -- or more complex logic to remove the oldest session.
    DECLARE @activeSessions INT;
    SELECT @activeSessions = COUNT(*)
    FROM [security].[userSession]
    WHERE [idUserAccount] = @idUserAccount AND [dateExpires] > GETUTCDATE();

    IF @activeSessions >= 5
    BEGIN
        ;THROW 51000, 'MaxSessionsReached', 1;
    END

    INSERT INTO [security].[userSession] (
        [idUserAccount],
        [idAccount],
        [token],
        [ipAddress],
        [userAgent],
        [dateCreated],
        [dateExpires]
    )
    VALUES (
        @idUserAccount,
        @idAccount,
        @token,
        @ipAddress,
        @userAgent,
        GETUTCDATE(),
        @dateExpires
    );

    SELECT SCOPE_IDENTITY() AS idUserSession;
END;
GO
