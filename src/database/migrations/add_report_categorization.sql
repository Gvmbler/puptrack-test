-- Migration to add report categorization for user profiles
-- This adds the necessary fields to properly categorize reports

USE PupTrackDB;
GO

-- Add categorization fields to Reports table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Reports') AND name = 'is_pet_owner')
BEGIN
    ALTER TABLE Reports ADD is_pet_owner BIT NOT NULL DEFAULT 0;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Reports') AND name = 'highlighted_by_users')
BEGIN
    ALTER TABLE Reports ADD highlighted_by_users NVARCHAR(MAX) DEFAULT '[]';
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Reports') AND name = 'report_category')
BEGIN
    ALTER TABLE Reports ADD report_category VARCHAR(20) DEFAULT 'sighting' CHECK (report_category IN ('missing', 'sighting'));
END

-- Create index for faster queries
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reports_User_Category')
BEGIN
    CREATE INDEX IX_Reports_User_Category ON Reports(user_id, report_category);
END

-- Create index for highlighted reports
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Reports_Status')
BEGIN
    CREATE INDEX IX_Reports_Status ON Reports(status);
END
