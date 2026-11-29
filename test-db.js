require('dotenv').config();
const mysql = require('mysql2/promise');

console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('Password mali?', process.env.DB_PASSWORD ? 'Ha' : 'Na');

(async () => {
  try {
    const con = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    const [rows] = await con.query('SELECT username FROM users');
    console.log('Database chale chhe. Users:', rows);
    await con.end();
  } catch (err) {
    console.log('ERROR:', err.message);
  }
})();