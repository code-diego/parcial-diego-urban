// Rutas de la API para incidencias
// Cubre los 3 casos de uso: CU-01 (crear), CU-02 (consultar), CU-03 (actualizar estado)

const path = require('path')
const fs   = require('fs')
const { randomBytes } = require('crypto')
const pool = require('../db')

// Genera un código único de 8 caracteres (ej: "A3B7X2KP")
function generarCodigo() {
  return randomBytes(4).toString('hex').toUpperCase()
}

// Transiciones válidas de estado (patrón Strategy / regla de negocio)
const transicionesValidas = {
  PENDIENTE:  ['EN_PROCESO', 'RECHAZADO'],
  EN_PROCESO: ['RESUELTO',   'RECHAZADO'],
  RESUELTO:   [],
  RECHAZADO:  [],
}

// Tipos de archivo permitidos
const tiposPermitidos = [
  'image/jpeg', 'image/png', 'image/webp',
  'video/mp4',  'video/webm',
  'audio/mpeg', 'audio/wav', 'audio/ogg',
]

module.exports = async function incidenciasRoutes(app) {

  // ------------------------------------------------
  // CU-01: Crear una nueva incidencia (con archivos)
  // POST /api/incidencias
  // ------------------------------------------------
  app.post('/', async (req, reply) => {
    const campos = {}
    const archivosGuardados = []

    // Leer los campos y archivos del multipart
    const partes = req.parts()

    for await (const parte of partes) {
      if (parte.type === 'file') {
        // Validar tipo MIME
        if (!tiposPermitidos.includes(parte.mimetype)) {
          return reply.status(400).send({ error: `Tipo de archivo no permitido: ${parte.mimetype}` })
        }

        // Leer el buffer del archivo
        const chunks = []
        for await (const chunk of parte.file) chunks.push(chunk)
        const buffer = Buffer.concat(chunks)

        // Validar tamaño (50 MB máximo)
        if (buffer.length > 50 * 1024 * 1024) {
          return reply.status(400).send({ error: 'El archivo supera el límite de 50 MB' })
        }

        // Guardar en disco
        const ext = path.extname(parte.filename) || '.bin'
        const nombreArchivo = `${Date.now()}-${randomBytes(4).toString('hex')}${ext}`
        const rutaArchivo = path.join(__dirname, '../../uploads', nombreArchivo)
        fs.writeFileSync(rutaArchivo, buffer)

        archivosGuardados.push({
          nombre_archivo:  nombreArchivo,
          nombre_original: parte.filename,
          tipo_mime:       parte.mimetype,
          tamanio:         buffer.length,
          url:             `/uploads/${nombreArchivo}`,
        })
      } else {
        campos[parte.fieldname] = parte.value
      }
    }

    // Validar campos obligatorios
    const { nombre, categoria, descripcion, direccion, latitud, longitud } = campos
    if (!nombre || !categoria || !descripcion || !direccion) {
      return reply.status(400).send({ error: 'Faltan campos obligatorios: nombre, categoria, descripcion, direccion' })
    }

    const categoriasValidas = ['BACHE', 'ALUMBRADO', 'BASURA', 'SEGURIDAD', 'EMERGENCIA']
    if (!categoriasValidas.includes(categoria)) {
      return reply.status(400).send({ error: 'Categoría no válida' })
    }

    // Patrón Factory: crear la incidencia con valores por defecto
    const codigo = generarCodigo()

    try {
      // Iniciar transacción para guardar incidencia y archivos juntos
      const client = await pool.connect()
      try {
        await client.query('BEGIN')

        const resInc = await client.query(
          `INSERT INTO incidencias (codigo, nombre, categoria, descripcion, direccion, latitud, longitud)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [codigo, nombre, categoria, descripcion, direccion, latitud || null, longitud || null]
        )
        const incidencia = resInc.rows[0]

        // Guardar archivos en la BD
        for (const archivo of archivosGuardados) {
          await client.query(
            `INSERT INTO archivos (incidencia_id, nombre_archivo, nombre_original, tipo_mime, tamanio, url)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [incidencia.id, archivo.nombre_archivo, archivo.nombre_original, archivo.tipo_mime, archivo.tamanio, archivo.url]
          )
        }

        await client.query('COMMIT')
        return reply.status(201).send({ ...incidencia, archivos: archivosGuardados })
      } catch (err) {
        await client.query('ROLLBACK')
        throw err
      } finally {
        client.release()
      }
    } catch (err) {
      console.error(err)
      return reply.status(500).send({ error: 'Error al guardar la incidencia' })
    }
  })

  // ------------------------------------------------
  // CU-02: Listar incidencias con filtros
  // GET /api/incidencias?categoria=BACHE&estado=PENDIENTE&pagina=1
  // ------------------------------------------------
  app.get('/', async (req, reply) => {
    const { categoria, estado, pagina = 1, limite = 9 } = req.query
    const offset = (pagina - 1) * limite

    let where = 'WHERE 1=1'
    const valores = []

    if (categoria) { valores.push(categoria); where += ` AND i.categoria = $${valores.length}` }
    if (estado)    { valores.push(estado);    where += ` AND i.estado = $${valores.length}` }

    try {
      const total = await pool.query(`SELECT COUNT(*) FROM incidencias i ${where}`, valores)

      valores.push(Number(limite), offset)
      const result = await pool.query(
        `SELECT i.*,
                json_agg(a.*) FILTER (WHERE a.id IS NOT NULL) AS archivos
         FROM incidencias i
         LEFT JOIN archivos a ON a.incidencia_id = i.id
         ${where}
         GROUP BY i.id
         ORDER BY i.creado_en DESC
         LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
        valores
      )

      return reply.send({
        total:   parseInt(total.rows[0].count),
        pagina:  parseInt(pagina),
        limite:  parseInt(limite),
        datos:   result.rows,
      })
    } catch (err) {
      console.error(err)
      return reply.status(500).send({ error: 'Error al obtener incidencias' })
    }
  })

  // ------------------------------------------------
  // CU-02: Buscar por código de seguimiento
  // GET /api/incidencias/codigo/:codigo
  // ------------------------------------------------
  app.get('/codigo/:codigo', async (req, reply) => {
    const { codigo } = req.params

    try {
      const result = await pool.query(
        `SELECT i.*,
                json_agg(a.*) FILTER (WHERE a.id IS NOT NULL) AS archivos,
                json_agg(h.* ORDER BY h.creado_en DESC) FILTER (WHERE h.id IS NOT NULL) AS historial
         FROM incidencias i
         LEFT JOIN archivos a ON a.incidencia_id = i.id
         LEFT JOIN historial_estados h ON h.incidencia_id = i.id
         WHERE i.codigo = $1
         GROUP BY i.id`,
        [codigo.toUpperCase()]
      )

      if (result.rows.length === 0) {
        return reply.status(404).send({ error: `No existe ninguna incidencia con el código ${codigo}` })
      }

      return reply.send(result.rows[0])
    } catch (err) {
      console.error(err)
      return reply.status(500).send({ error: 'Error en la búsqueda' })
    }
  })

  // ------------------------------------------------
  // CU-03: Actualizar estado de una incidencia
  // PATCH /api/incidencias/:id/estado
  // ------------------------------------------------
  app.patch('/:id/estado', async (req, reply) => {
    const { id } = req.params
    const { nuevo_estado, comentario } = req.body

    if (!nuevo_estado) {
      return reply.status(400).send({ error: 'Se requiere el campo nuevo_estado' })
    }

    try {
      // Obtener el estado actual
      const actual = await pool.query('SELECT estado FROM incidencias WHERE id = $1', [id])
      if (actual.rows.length === 0) {
        return reply.status(404).send({ error: 'Incidencia no encontrada' })
      }

      const estadoActual = actual.rows[0].estado
      const permitidos = transicionesValidas[estadoActual] || []

      // Validar que la transición sea válida
      if (!permitidos.includes(nuevo_estado)) {
        return reply.status(400).send({
          error: `No se puede cambiar de ${estadoActual} a ${nuevo_estado}. Permitidos: ${permitidos.join(', ') || 'ninguno'}`,
        })
      }

      // Al rechazar se necesita un comentario
      if (nuevo_estado === 'RECHAZADO' && !comentario) {
        return reply.status(400).send({ error: 'Se requiere un motivo para rechazar la incidencia' })
      }

      // Patrón Observer: guardar el cambio de estado en el historial automáticamente
      const client = await pool.connect()
      try {
        await client.query('BEGIN')

        await client.query(
          'UPDATE incidencias SET estado = $1, actualizado_en = NOW() WHERE id = $2',
          [nuevo_estado, id]
        )

        await client.query(
          'INSERT INTO historial_estados (incidencia_id, estado_antes, estado_nuevo, comentario) VALUES ($1, $2, $3, $4)',
          [id, estadoActual, nuevo_estado, comentario || null]
        )

        await client.query('COMMIT')
        return reply.send({ mensaje: 'Estado actualizado', estado_nuevo: nuevo_estado })
      } catch (err) {
        await client.query('ROLLBACK')
        throw err
      } finally {
        client.release()
      }
    } catch (err) {
      console.error(err)
      return reply.status(500).send({ error: 'Error al actualizar el estado' })
    }
  })

  // ------------------------------------------------
  // CU-03: Ver historial de estados
  // GET /api/incidencias/:id/historial
  // ------------------------------------------------
  app.get('/:id/historial', async (req, reply) => {
    const { id } = req.params
    try {
      const result = await pool.query(
        'SELECT * FROM historial_estados WHERE incidencia_id = $1 ORDER BY creado_en DESC',
        [id]
      )
      return reply.send(result.rows)
    } catch (err) {
      return reply.status(500).send({ error: 'Error al obtener historial' })
    }
  })

}
