/**
 * @schema security
 * Contains tables for authentication, authorization, users, roles, and permissions.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'security')
BEGIN
    EXEC('CREATE SCHEMA security');
END
GO

/**
 * @table userAccount Stores user account information, credentials, and security-related status.
 * @multitenancy true
 * @softDelete true
 * @alias usrAcc
 */
CREATE TABLE [security].[userAccount] (
    [idUserAccount] INT IDENTITY(1,1) NOT NULL,
    [idAccount] INT NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [passwordHash] NVARCHAR(255) NOT NULL,
    [failedLoginAttempts] INT NOT NULL,
    [lockoutEnd] DATETIME2 NULL,
    [dateCreated] DATETIME2 NOT NULL,
    [dateModified] DATETIME2 NOT NULL,
    [deleted] BIT NOT NULL
);
GO

/**
 * @table userSession Stores active user sessions and associated metadata.
 * @multitenancy true
 * @softDelete false
 * @alias usrSess
 */
CREATE TABLE [security].[userSession] (
    [idUserSession] INT IDENTITY(1,1) NOT NULL,
    [idUserAccount] INT NOT NULL,
    [idAccount] INT NOT NULL,
    [token] NVARCHAR(1024) NOT NULL,
    [ipAddress] NVARCHAR(45) NOT NULL,
    [userAgent] NVARCHAR(500) NOT NULL,
    [dateCreated] DATETIME2 NOT NULL,
    [dateExpires] DATETIME2 NOT NULL
);
GO

-- Constraints for userAccount

/**
 * @primaryKey pkUserAccount
 * @keyType Object
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [pkUserAccount] PRIMARY KEY CLUSTERED ([idUserAccount]);
GO

/**
 * @foreignKey fkUserAccount_Account Links user account to a tenant account.
 * @target subscription.account
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [fkUserAccount_Account] FOREIGN KEY ([idAccount])
REFERENCES [subscription].[account]([idAccount]);
GO

/**
 * @default dfUserAccount_FailedLoginAttempts
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [dfUserAccount_FailedLoginAttempts] DEFAULT (0) FOR [failedLoginAttempts];
GO

/**
 * @default dfUserAccount_DateCreated
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [dfUserAccount_DateCreated] DEFAULT (GETUTCDATE()) FOR [dateCreated];
GO

/**
 * @default dfUserAccount_DateModified
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [dfUserAccount_DateModified] DEFAULT (GETUTCDATE()) FOR [dateModified];
GO

/**
 * @default dfUserAccount_Deleted
 */
ALTER TABLE [security].[userAccount]
ADD CONSTRAINT [dfUserAccount_Deleted] DEFAULT (0) FOR [deleted];
GO

-- Constraints for userSession

/**
 * @primaryKey pkUserSession
 * @keyType Object
 */
ALTER TABLE [security].[userSession]
ADD CONSTRAINT [pkUserSession] PRIMARY KEY CLUSTERED ([idUserSession]);
GO

/**
 * @foreignKey fkUserSession_UserAccount Links session to a user account.
 * @target security.userAccount
 */
ALTER TABLE [security].[userSession]
ADD CONSTRAINT [fkUserSession_UserAccount] FOREIGN KEY ([idUserAccount])
REFERENCES [security].[userAccount]([idUserAccount]);
GO

/**
 * @foreignKey fkUserSession_Account Links session to a tenant account.
 * @target subscription.account
 */
ALTER TABLE [security].[userSession]
ADD CONSTRAINT [fkUserSession_Account] FOREIGN KEY ([idAccount])
REFERENCES [subscription].[account]([idAccount]);
GO

-- Indexes

/**
 * @index uqUserAccount_Account_Email
 * @type Search
 * @unique true
 * @filter Ensures email is unique per account for active users.
 */
CREATE UNIQUE NONCLUSTERED INDEX [uqUserAccount_Account_Email]
ON [security].[userAccount]([idAccount], [email])
WHERE [deleted] = 0;
GO

/**
 * @index ixUserSession_UserAccount
 * @type ForeignKey
 * @filter For efficient lookup of a user's sessions.
 */
CREATE NONCLUSTERED INDEX [ixUserSession_UserAccount]
ON [security].[userSession]([idUserAccount]);
GO
