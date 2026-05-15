// Servidor principal - UrbanReport API
// Autor: Diego | Desarrollo de Software

require('dotenv').config()

const fastify = require('fastify')({
  // logger false para que los logs sean mas limpios mientras desarrollamos
  logger: false,
})
const path = require('path')

const PORT = process.env.PORT || 3001

// ── Plugins ──────────────────────────────────────────────────

// CORS: permite peticiones desde cualquier origen local (Live Server, Vite, etc.)
fastify.register(require('@fastify/cors'), {
  origin: true, // acepta cualquier origen en desarrollo
})

// Multipart: para recibir archivos en el formulario
fastify.register(require('@fastify/multipart'), {
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB por archivo
    files: 3,                    // maximo 3 archivos por reporte
  },
})

// Static: sirve los archivos subidos (fotos, videos, audios)
fastify.register(require('@fastify/static'), {
  root:   path.join(__dirname, '../uploads'),
  prefix: '/uploads/',
})

// ── Rutas ────────────────────────────────────────────────────
fastify.get('/', async () => {
  return {
    api: 'UrbanReport',
    version: '1.0.0',
    endpoints: {
      'POST /api/incidencias': 'Crear nueva incidencia (multipart/form-data)',
      'GET /api/incidencias': 'Listar incidencias con filtros',
      'GET /api/incidencias/codigo/:codigo': 'Buscar por código de seguimiento',
      'PATCH /api/incidencias/:id/estado': 'Cambiar estado de una incidencia',
      'GET /api/incidencias/:id/historial': 'Ver historial de cambios',
      'GET /uploads/:archivo': 'Descargar archivos multimedia',
      'GET /health': 'Health check',
    },
  }
})

fastify.register(require('./routes/incidencias'), { prefix: '/api/incidencias' })

fastify.get('/health', async () => {
  return { estado: 'ok', mensaje: 'UrbanReport API funcionando' }
})

// ── Iniciar servidor ─────────────────────────────────────────
const iniciar = async () => {
  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' })
    console.log('')
    console.log('  UrbanReport API - corriendo')
    console.log('  http://localhost:' + PORT)
    console.log('  http://localhost:' + PORT + '/health')
    console.log('')
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      console.error('\n  ERROR: El puerto ' + PORT + ' ya esta ocupado.')
      console.error('  Cierra la terminal anterior o cambia PORT en el .env\n')
    } else {
      console.error('\n  ERROR al iniciar el servidor:', err.message, '\n')
    }
    process.exit(1)
  }
}

iniciar()
