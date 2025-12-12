require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test de conexión
pool.getConnection()
    .then(conn => {
        pool.releaseConnection(conn);
        console.log('✅ Conectado a HairBooking DB');
    })
    .catch(err => console.error('❌ Error BD:', err.message));

module.exports = pool;