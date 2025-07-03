import sql from 'mssql';

const config = {
    user: 'sa',
    password: 'Gambler1337!',
    server: 'localhost',
    port: 1433,
    database: 'Puptrack',
    options: {
        encrypt: false,
        trustServerCertificate: true
    } 
};
    
const pool = new sql.ConnectionPool(config);
const poolConnect = pool.connect();

export { sql, pool, poolConnect, config };