-- Script to rename AVATAR column to AVATAR_URL in ACCOUNT table
-- Database: cinechao_db

USE [cinechao_db]
GO

-- Step 1: Check if AVATAR column exists and AVATAR_URL doesn't exist
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_NAME = 'ACCOUNT' AND COLUMN_NAME = 'AVATAR')
   AND NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
                   WHERE TABLE_NAME = 'ACCOUNT' AND COLUMN_NAME = 'AVATAR_URL')
BEGIN
    PRINT 'Renaming AVATAR column to AVATAR_URL...'
    
    -- Rename the column
    EXEC sp_rename 'dbo.ACCOUNT.AVATAR', 'AVATAR_URL', 'COLUMN'
    
    PRINT 'Column renamed successfully from AVATAR to AVATAR_URL'
END
ELSE
BEGIN
    IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_NAME = 'ACCOUNT' AND COLUMN_NAME = 'AVATAR_URL')
    BEGIN
        PRINT 'AVATAR_URL column already exists!'
    END
    ELSE
    BEGIN
        PRINT 'AVATAR column does not exist!'
    END
END
GO

-- Step 2: Verify the change
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ACCOUNT' 
  AND COLUMN_NAME IN ('AVATAR', 'AVATAR_URL')
ORDER BY COLUMN_NAME
GO

-- Step 3: Show updated table structure
SELECT TOP 5 
    [ACCOUNT_ID],
    [ROLE_ID],
    [USERNAME],
    [PASSWORD_HASH],
    [FULL_NAME],
    [EMAIL],
    [PHONE_NUMBER],
    [ADDRESS_DETAIL],
    [STATUS],
    [CREATED_AT],
    [AVATAR_URL]  -- This should now work
FROM [cinechao_db].[dbo].[ACCOUNT]
GO

PRINT 'Script completed successfully!'
