import sql from 'mssql';
import { setupDatabaseSchema } from './database/setupSchema.js';

// Database configuration with enhanced error handling
const config: sql.config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'Gambler1337!',
  server: process.env.DB_SERVER || 'localhost',
  port: 1433,
  database: process.env.DB_NAME || 'Puptrack',
  options: {
    encrypt: process.env.NODE_ENV === 'production',
    trustServerCertificate: true,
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

// Create connection pool with retry logic
let pool: sql.ConnectionPool | null = null;
let poolConnect: Promise<void> | null = null;

async function createConnectionPool() {
  try {
    console.log('Creating database connection pool...');
    
    pool = new sql.ConnectionPool(config);
    
    // Add connection event listeners
    pool.on('connect', () => {
      console.log('Database connection established');
    });
    
    pool.on('error', (err) => {
      console.error('Database pool error:', err);
    });
    
    pool.on('close', () => {
      console.log('Database connection closed');
    });
    
    // Connect to database
    await pool.connect();
    console.log('Connected to SQL Server database');
    
    // Setup database schema
    await setupDatabaseSchema();
    
  } catch (err) {
    console.error('Database connection failed:', err);
    throw err;
  }
}

// Initialize connection with retry logic
async function initializeDatabase() {
  const maxRetries = 3;
  let retryCount = 0;
  
  while (retryCount < maxRetries) {
    try {
      await createConnectionPool();
      return;
    } catch (err) {
      retryCount++;
      console.error(`Database connection attempt ${retryCount} failed:`, err);
      
      if (retryCount < maxRetries) {
        console.log(`Retrying in 2 seconds... (${retryCount}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        console.error('All database connection attempts failed');
        throw err;
      }
    }
  }
}

// Get database pool with initialization
async function getDatabasePool() {
  if (!pool) {
    await initializeDatabase();
  }
  return pool!;
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Closing database connection...');
  if (pool) {
    await pool.close();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Closing database connection...');
  if (pool) {
    await pool.close();
  }
  process.exit(0);
});

// Export functions
export { sql, getDatabasePool, initializeDatabase };
