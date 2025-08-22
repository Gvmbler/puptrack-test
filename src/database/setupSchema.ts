import { sql, getDatabasePool } from '../db.js';

export async function setupDatabaseSchema() {
  try {
    const pool = await getDatabasePool();
    console.log('Setting up database schema...');

    // Check if Reports table exists
    const tableCheck = await pool.request()
      .query(`
        SELECT * FROM sysobjects WHERE name='Reports' AND xtype='U'
      `);

    if (tableCheck.recordset.length === 0) {
      console.log('Creating Reports table...');
      await pool.request().query(`
        CREATE TABLE Reports (
          id INT IDENTITY(1,1) PRIMARY KEY,
          pet_id INT NULL,
          user_id INT NOT NULL,
          type VARCHAR(20) NOT NULL CHECK (type IN ('missing', 'sighted', 'found')),
          pet_type VARCHAR(50) NOT NULL,
          date VARCHAR(50),
          location VARCHAR(255),
          description TEXT,
          images VARCHAR(MAX),
          status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'cancelled')),
          created_at DATETIME2 DEFAULT GETDATE(),
          updated_at DATETIME2 DEFAULT GETDATE(),
          is_sighted_by_user BIT DEFAULT 0,
          is_own_pet BIT DEFAULT 0,
          FOREIGN KEY (pet_id) REFERENCES Perro(id),
          FOREIGN KEY (user_id) REFERENCES Users(id_user)
        );
      `);
    }

    // Create indexes
    await pool.request().query(`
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
    `);

    // Create UserStats table
    const userStatsCheck = await pool.request()
      .query(`
        SELECT * FROM sysobjects WHERE name='UserStats' AND xtype='U'
      `);

    if (userStatsCheck.recordset.length === 0) {
      console.log('Creating UserStats table...');
      await pool.request().query(`
        CREATE TABLE UserStats (
          user_id INT PRIMARY KEY,
          total_reports INT DEFAULT 0,
          missing_reports INT DEFAULT 0,
          sighting_reports INT DEFAULT 0,
          own_pet_reports INT DEFAULT 0,
          last_updated DATETIME2 DEFAULT GETDATE(),
          FOREIGN KEY (user_id) REFERENCES Users(id_user)
        );
      `);
    }

    console.log('Database schema setup completed successfully');
  } catch (error) {
    console.error('Error setting up database schema:', error);
    throw error;
  }
}
