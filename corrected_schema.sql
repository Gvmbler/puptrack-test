-- Enhanced Reports Table Structure - CORRECTED VERSION
-- This script creates the necessary tables and relationships for tracking user reports
-- Fixed the missing column issue and improved execution order

-- Ensure Reports table exists with enhanced structure
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Reports' AND xtype='U')
BEGIN
    CREATE TABLE Reports (
        id INT IDENTITY(1,1) PRIMARY KEY,
        pet_id INT NULL, -- NULL for sighting reports without specific pet
        user_id INT NOT NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('missing', 'sighted', 'found')),
        pet_type VARCHAR(50) NOT NULL,
        date VARCHAR(50),
        location VARCHAR(255),
        description TEXT,
        images VARCHAR(MAX), -- JSON array of image URLs
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'cancelled')),
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),
        is_sighted_by_user BIT DEFAULT 0, -- 1 if user reported sighting
        is_own_pet BIT DEFAULT 0, -- 1 if report is for user's own pet
        FOREIGN KEY (pet_id) REFERENCES Perro(id),
        FOREIGN KEY (user_id) REFERENCES Users(id_user)
    );
END
ELSE
BEGIN
    -- Ensure all columns exist in existing table
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Reports') AND name = 'is_own_pet')
    BEGIN
        ALTER TABLE Reports ADD is_own_pet BIT DEFAULT 0;
    END
    
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Reports') AND name = 'is_sighted_by_user')
    BEGIN
        ALTER TABLE Reports ADD is_sighted_by_user BIT DEFAULT 0;
    END
END

-- Create indexes for performance (only if they don't exist)
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_reports_user_id')
    CREATE INDEX idx_reports_user_id ON Reports(user_id);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_reports_pet_id')
    CREATE INDEX idx_reports_pet_id ON Reports(pet_id);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_reports_type')
    CREATE INDEX idx_reports_type ON Reports(type);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_reports_status')
    CREATE INDEX idx_reports_status ON Reports(status);

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_reports_created_at')
    CREATE INDEX idx_reports_created_at ON Reports(created_at DESC);

-- User Statistics Table for caching report counts
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='UserStats' AND xtype='U')
BEGIN
    CREATE TABLE UserStats (
        user_id INT PRIMARY KEY,
        total_reports INT DEFAULT 0,
        missing_reports INT DEFAULT 0,
        sighting_reports INT DEFAULT 0,
        own_pet_reports INT DEFAULT 0,
        last_updated DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES Users(id_user)
    );
END

-- Drop existing procedure if it exists
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'P' AND name = 'UpdateUserStats')
    DROP PROCEDURE UpdateUserStats;
GO

-- Create stored procedure to update user statistics
CREATE PROCEDURE UpdateUserStats
    @userId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    MERGE UserStats AS target
    USING (
        SELECT 
            @userId as user_id,
            COUNT(*) as total_reports,
            SUM(CASE WHEN type = 'missing' THEN 1 ELSE 0 END) as missing_reports,
            SUM(CASE WHEN type = 'sighted' THEN 1 ELSE 0 END) as sighting_reports,
            SUM(CASE WHEN is_own_pet = 1 THEN 1 ELSE 0 END) as own_pet_reports
        FROM Reports 
        WHERE user_id = @userId AND status = 'active'
    ) AS source
    ON target.user_id = source.user_id
    WHEN MATCHED THEN
        UPDATE SET 
            total_reports = source.total_reports,
            missing_reports = source.missing_reports,
            sighting_reports = source.sighting_reports,
            own_pet_reports = source.own_pet_reports,
            last_updated = GETDATE()
    WHEN NOT MATCHED THEN
        INSERT (user_id, total_reports, missing_reports, sighting_reports, own_pet_reports)
        VALUES (source.user_id, source.total_reports, source.missing_reports, source.sighting_reports, source.own_pet_reports);
END
GO

-- Drop existing trigger if it exists
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'TR' AND name = 'trg_UpdateUserStats')
    DROP TRIGGER trg_UpdateUserStats;
GO

-- Create trigger to automatically update UserStats when Reports change
CREATE TRIGGER trg_UpdateUserStats
ON Reports
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @userIds TABLE (user_id INT);
    
    -- Get affected user IDs
    INSERT INTO @userIds
    SELECT DISTINCT user_id FROM inserted
    UNION
    SELECT DISTINCT user_id FROM deleted;
    
    -- Update stats for affected users
    DECLARE @userId INT;
    DECLARE user_cursor CURSOR FOR
    SELECT user_id FROM @userIds;
    
    OPEN user_cursor;
    FETCH NEXT FROM user_cursor INTO @userId;
    
    WHILE @@FETCH_STATUS = 0
    BEGIN
        EXEC UpdateUserStats @userId;
        FETCH NEXT FROM user_cursor INTO @userId;
    END
    
    CLOSE user_cursor;
    DEALLOCATE user_cursor;
END
GO

PRINT 'Schema updated successfully!';
