import { pool, poolConnect } from './db.js';

async function testConnection() {
    try {
        // Wait for the pool to be ready
        await poolConnect;
        
        // Test a simple query
        const result = await pool.request().query('SELECT 1 as test');
        console.log('Conexión exitosa a SQL Server');
        console.log('Test query result:', result.recordset[0]);
        
        // Close the connection
        await pool.close();
    } catch (err) {
        console.error('Error al conectar:', err);
    }
}   

testConnection();
