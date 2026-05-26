// Conexion a PostgreSQL
// Patron Singleton: un solo pool en toda la app

const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'urbanreport',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
})

// Probar conexion al iniciar
pool.connect((err, client, release) => {
  if (err) {
    console.error('\n  ERROR de base de datos:', err.message)
    console.error('  Revisa tus datos en el archivo .env\n')
    return
  }
  release()
  console.log('  Base de datos: conectado a "' + (process.env.DB_NAME || 'urbanreport') + '"')
})

module.exports = pool
