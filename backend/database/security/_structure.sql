/**
 * @schema security
 * Contains tables for authentication, authorization, users, roles, and permissions.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'security')
BEGIN
    EXEC('CREATE SCHEMA security');
END
GO

-- FEATURE INTEGRATION POINT: User, Role, Permission tables will be defined here.
-- Example: A 'user' table would be created here for the login feature.
