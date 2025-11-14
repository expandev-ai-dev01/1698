/**
 * @load {account}
 * Initial seed data for the subscription schema.
 */

-- It can be useful to have a default account for testing or system purposes.
SET IDENTITY_INSERT [subscription].[account] ON;

INSERT INTO [subscription].[account] ([idAccount], [name], [dateCreated], [dateModified], [deleted])
VALUES
(1, 'Default Account', GETUTCDATE(), GETUTCDATE(), 0);

SET IDENTITY_INSERT [subscription].[account] OFF;
GO
