import sql from 'mssql';

// Database configuration
const config: sql.config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'Gambler1337!',
  server: process.env.DB_SERVER || 'localhost',
  port: 1433,
  database: process.env.DB_NAME || 'Puptrack',
  options: {
    encrypt: process.env.NODE_ENV === 'production', // Use encryption in production
    trustServerCertificate: true, // For local development
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 30000,
  requestTimeout: 30000,
};

// Create connection pool
const pool = new sql.ConnectionPool(config);

// Connect to database
const poolConnect = pool.connect()
  .then(() => {
    console.log('Connected to SQL Server database');
    return checkAndFixSchema();
  })
  .catch((err) => {
    console.error('Database connection failed:', err);
    process.exit(1);
  });

// Function to check and fix database schema
async function checkAndFixSchema() {
  try {
    // Check if imagen column exists and its type
    const result = await pool.request().query(`
      SELECT 
        COLUMN_NAME,
        IS_NULLABLE,
        DATA_TYPE,
        CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Perro' AND COLUMN_NAME = 'imagen'
    `);

    if (result.recordset.length > 0) {
      const imagenColumn = result.recordset[0];
      console.log('Current imagen column config:', imagenColumn);
      
      // If imagen column is VARBINARY, change it to VARCHAR for storing URLs
      if (imagenColumn.DATA_TYPE === 'varbinary') {
        console.log('Converting imagen column from VARBINARY to VARCHAR for URL storage...');
        await pool.request().query(`
          ALTER TABLE Perro ALTER COLUMN imagen VARCHAR(500) NULL
        `);
        console.log('imagen column updated to VARCHAR(500) for URL storage');
      } else if (imagenColumn.DATA_TYPE === 'varchar' || imagenColumn.DATA_TYPE === 'nvarchar') {
        console.log('imagen column already configured for URL storage');
      }
    } else {
      console.log('imagen column does not exist, creating it for URL storage...');
      await pool.request().query(`
        ALTER TABLE Perro ADD imagen VARCHAR(500) NULL
      `);
      console.log('imagen column created for URL storage');
    }

    // Verify all required columns exist
    const columnsResult = await pool.request().query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Perro'
    `);
    
    const existingColumns = columnsResult.recordset.map(row => row.COLUMN_NAME);
    const requiredColumns = ['nom', 'gender', 'birthday', 'raza', 'conditions', 'contacts', 'cardColor', 'imagen', 'id_user'];
    
    for (const column of requiredColumns) {
      if (!existingColumns.includes(column)) {
        console.log(`Missing column ${column}, adding it...`);
        
        let columnDef = '';
        switch (column) {
          case 'nom':
            columnDef = 'nom NVARCHAR(255) NOT NULL DEFAULT \'Unknown\'';
            break;
          case 'gender':
            columnDef = 'gender NVARCHAR(10) NULL';
            break;
          case 'birthday':
            columnDef = 'birthday NVARCHAR(20) NULL';
            break;
          case 'raza':
            columnDef = 'raza NVARCHAR(255) NULL';
            break;
          case 'conditions':
            columnDef = 'conditions NVARCHAR(1000) NULL';
            break;
          case 'contacts':
            columnDef = 'contacts NVARCHAR(500) NULL';
            break;
          case 'cardColor':
            columnDef = 'cardColor NVARCHAR(10) NULL';
            break;
          case 'imagen':
            columnDef = 'imagen VARCHAR(500) NULL';
            break;
          case 'id_user':
            columnDef = 'id_user INT NOT NULL DEFAULT 1';
            break;
        }
        
        await pool.request().query(`ALTER TABLE Perro ADD ${columnDef}`);
        console.log(`Added column ${column}`);
      }
    }

    console.log('Database schema verification completed');
  } catch (error) {
    console.error('Error checking/fixing database schema:', error);
  }
}

// Handle pool errors
pool.on('error', (err) => {
  console.error('Database pool error:', err);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Closing database connection...');
  await pool.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Closing database connection...');
  await pool.close();
  process.exit(0);
});

export { sql, pool, poolConnect };