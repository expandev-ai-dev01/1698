/**
 * @schema functional
 * Contains tables related to the core business logic and entities of the application.
 */
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'functional')
BEGIN
    EXEC('CREATE SCHEMA functional');
END
GO

-- FEATURE INTEGRATION POINT: Add feature-specific tables here.
-- All tables in this schema should follow multi-tenancy patterns.
