const mysql = require("mysql2/promise");
const dbConfig = require("./database");

//CREATE USER 'chaibiazi'@'%' IDENTIFIED BY 'chaibiazi2025';
//CREATE USER 'AgurbiWad'@'%' IDENTIFIED BY 'AgurbiWad2025';

const pool = mysql.createPool({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  port: dbConfig.port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
