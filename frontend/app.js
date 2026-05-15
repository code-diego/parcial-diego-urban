// app.js — Lógica del frontend
// UrbanReport | Diego

const API = 'http://localhost:3001/api'

let paginaActual = 1
let categoriaSeleccionada = ''
let estadoAdminFiltro = 'PENDIENTE'
let incidenciaEnModal = null

// ==========================================
// NAVEGACIÓN — mostrar/ocultar vistas
// ==========================================
function mostrarVista(nombre) {
  document.querySelectorAll('.vista').forEach(v => v.classList.remove('activa'))
  document.querySelectorAll('nav a').forEach(a => a.classList.remove('activo'))

  document.getElementById('vista-' + nombre).classList.add('activa')
  document.getElementById('nav-' + nombre).classList.add('activo')

  if (nombre === 'inicio') cargarIncidencias()
  if (nombre === 'admin')  cargarAdmin()
}

// ==========================================
// CU-02 — LISTAR INCIDENCIAS
// ==========================================
async function cargarIncidencias() {
  const cat    = document.getElementById('f-categoria').value
  const estado = document.getElementById('f-estado').value

  let url = `${API}/incidencias?pagina=${paginaActual}&limite=9`
  if (cat)    url += `&categoria=${cat}`
  if (estado) url += `&estado=${estado}`

  try {
    const res  = await fetch(url)
    const data = await res.json()

    document.getElementById('total-texto').textContent = `${data.total} incidencia(s) registrada(s)`

    const lista = document.getElementById('lista-incidencias')

    if (data.datos.length === 0) {
      lista.innerHTML = '<p style="color:#999; grid-column:1/-1">No hay incidencias con esos filtros.</p>'
      document.getElementById('paginacion').innerHTML = ''
      return
    }

    lista.innerHTML = data.datos.map(inc => `
      <div class="card" style="cursor:pointer" onclick="abrirDetalle(${inc.id})">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px">
          <span style="font-size:22px">${iconoCategoria(inc.categoria)}</span>
          <span class="badge badge-${inc.estado}">${etiquetaEstado(inc.estado)}</span>
        </div>
        <p style="font-size:11px; color:#999; font-family:monospace">#${inc.codigo}</p>
        <p style="font-weight:bold; margin:3px 0">${inc.categoria}</p>
        <p style="font-size:13px; color:#555; margin-bottom:6px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical">
          ${inc.descripcion}
        </p>
        <p style="font-size:12px; color:#888">📍 ${inc.direccion}</p>
        <p style="font-size:11px; color:#bbb; margin-top:4px">${formatearFecha(inc.creado_en)}</p>
        ${(inc.archivos || []).length > 0 ? `<p style="font-size:12px; color:#666; margin-top:4px">📎 ${inc.archivos.length} archivo(s)</p>` : ''}
      </div>
    `).join('')

    // Paginación
    const totalPaginas = Math.ceil(data.total / 9)
    const pag = document.getElementById('paginacion')
    pag.innerHTML = ''
    if (totalPaginas > 1) {
      if (paginaActual > 1) {
        const btnAntes = document.createElement('button')
        btnAntes.className = 'btn btn-gris'
        btnAntes.textContent = '← Anterior'
        btnAntes.onclick = () => { paginaActual--; cargarIncidencias() }
        pag.appendChild(btnAntes)
      }
      const info = document.createElement('span')
      info.textContent = `${paginaActual} / ${totalPaginas}`
      info.style = 'padding:8px 14px; background:white; border-radius:6px; font-size:13px'
      pag.appendChild(info)
      if (paginaActual < totalPaginas) {
        const btnSig = document.createElement('button')
        btnSig.className = 'btn btn-azul'
        btnSig.textContent = 'Siguiente →'
        btnSig.onclick = () => { paginaActual++; cargarIncidencias() }
        pag.appendChild(btnSig)
      }
    }
  } catch (e) {
    document.getElementById('lista-incidencias').innerHTML =
      '<p class="alerta alerta-error">No se pudo conectar con el servidor.</p>'
  }
}

// ==========================================
// MODAL — Ver detalle de una incidencia
// ==========================================
async function abrirDetalle(id) {
  try {
    // Buscar por id en la lista ya cargada (o hacer una nueva petición al historial)
    const res = await fetch(`${API}/incidencias/${id}/historial`)
    const historial = await res.json()

    // También obtener datos de la incidencia del listado actual
    const resInc = await fetch(`${API}/incidencias?limite=100`)
    const data   = await resInc.json()
    const inc    = data.datos.find(i => i.id === id)
    if (!inc) return

    incidenciaEnModal = inc

    document.getElementById('modal-titulo').textContent = `Incidencia #${inc.codigo}`

    const archivosHtml = (inc.archivos || []).map(a => {
      if (a.tipo_mime.startsWith('image/')) return `<img src="http://localhost:3001${a.url}" alt="${a.nombre_original}">`
      if (a.tipo_mime.startsWith('video/')) return `<video controls src="http://localhost:3001${a.url}"></video>`
      if (a.tipo_mime.startsWith('audio/')) return `<div style="padding:8px"><p style="font-size:12px;margin-bottom:4px">🎵 ${a.nombre_original}</p><audio controls src="http://localhost:3001${a.url}"></audio></div>`
      return ''
    }).join('')

    const historialHtml = historial.length > 0
      ? historial.map(h => `
          <div class="historial-item">
            <span class="badge badge-${h.estado_antes}">${etiquetaEstado(h.estado_antes)}</span>
            → <span class="badge badge-${h.estado_nuevo}">${etiquetaEstado(h.estado_nuevo)}</span>
            ${h.comentario ? `<p style="margin-top:4px; color:#555">${h.comentario}</p>` : ''}
            <p style="color:#bbb; font-size:11px; margin-top:2px">${formatearFecha(h.creado_en)}</p>
          </div>
        `).join('')
      : '<p style="color:#999; font-size:13px">Sin cambios de estado aún.</p>'

    document.getElementById('modal-contenido').innerHTML = `
      <div style="margin-bottom:12px">
        <span class="badge badge-${inc.estado}">${etiquetaEstado(inc.estado)}</span>
      </div>
      <p style="font-size:13px; margin-bottom:6px"><strong>Categoría:</strong> ${inc.categoria}</p>
      <p style="font-size:13px; margin-bottom:6px"><strong>Reportado por:</strong> ${inc.nombre}</p>
      <p style="font-size:13px; margin-bottom:6px"><strong>Dirección:</strong> ${inc.direccion}</p>
      <p style="font-size:13px; margin-bottom:6px"><strong>Descripción:</strong> ${inc.descripcion}</p>
      <p style="font-size:13px; margin-bottom:12px"><strong>Fecha:</strong> ${formatearFecha(inc.creado_en)}</p>

      ${archivosHtml ? `<p style="font-weight:bold; margin-bottom:6px">Archivos adjuntos</p><div class="media-grid">${archivosHtml}</div>` : ''}

      <p style="font-weight:bold; margin-top:14px; margin-bottom:6px">Historial de estados</p>
      ${historialHtml}
    `

    document.getElementById('overlay-modal').classList.add('visible')
  } catch (e) {
    alert('Error al cargar el detalle')
  }
}

function cerrarModal() {
  document.getElementById('overlay-modal').classList.remove('visible')
  incidenciaEnModal = null
}

// ==========================================
// CU-01 — ENVIAR REPORTE
// ==========================================
function seleccionarCategoria(valor, el) {
  document.querySelectorAll('.cat-opcion').forEach(o => o.classList.remove('seleccionado'))
  el.classList.add('seleccionado')
  categoriaSeleccionada = valor
}

function mostrarArchivosSeleccionados() {
  const archivos = document.getElementById('r-archivos').files
  const div = document.getElementById('archivos-seleccionados')
  if (archivos.length === 0) { div.innerHTML = ''; return }
  div.innerHTML = Array.from(archivos).map(f =>
    `<span>✓ ${f.name} (${(f.size/1024/1024).toFixed(2)} MB)</span>`
  ).join('<br>')
}

async function enviarReporte() {
  const nombre      = document.getElementById('r-nombre').value.trim()
  const descripcion = document.getElementById('r-descripcion').value.trim()
  const direccion   = document.getElementById('r-direccion').value.trim()
  const latitud     = document.getElementById('r-latitud').value
  const longitud    = document.getElementById('r-longitud').value
  const archivos    = document.getElementById('r-archivos').files

  // Validaciones básicas
  if (!nombre)             return mostrarMsg('msg-reporte', 'El nombre es obligatorio', 'error')
  if (!categoriaSeleccionada) return mostrarMsg('msg-reporte', 'Selecciona una categoría', 'error')
  if (!descripcion)        return mostrarMsg('msg-reporte', 'La descripción es obligatoria', 'error')
  if (!direccion)          return mostrarMsg('msg-reporte', 'La dirección es obligatoria', 'error')

  const fd = new FormData()
  fd.append('nombre',      nombre)
  fd.append('categoria',   categoriaSeleccionada)
  fd.append('descripcion', descripcion)
  fd.append('direccion',   direccion)
  if (latitud)  fd.append('latitud',  latitud)
  if (longitud) fd.append('longitud', longitud)
  for (const archivo of archivos) fd.append('files', archivo)

  const btn = document.getElementById('btn-enviar')
  btn.disabled = true
  btn.textContent = 'Enviando...'

  try {
    const res  = await fetch(`${API}/incidencias`, { method: 'POST', body: fd })
    const data = await res.json()

    if (!res.ok) {
      mostrarMsg('msg-reporte', data.error || 'Error al enviar', 'error')
      return
    }

    // Mostrar el código de seguimiento
    document.getElementById('form-reporte-contenedor').style.display = 'none'
    document.getElementById('reporte-exitoso').style.display = 'block'
    document.getElementById('codigo-generado').textContent = data.codigo
    document.getElementById('msg-reporte').innerHTML = ''
  } catch (e) {
    mostrarMsg('msg-reporte', 'No se pudo conectar con el servidor', 'error')
  } finally {
    btn.disabled = false
    btn.textContent = 'Enviar reporte'
  }
}

function nuevoReporte() {
  document.getElementById('form-reporte-contenedor').style.display = 'block'
  document.getElementById('reporte-exitoso').style.display = 'none'
  document.getElementById('r-nombre').value = ''
  document.getElementById('r-descripcion').value = ''
  document.getElementById('r-direccion').value = ''
  document.getElementById('r-archivos').value = ''
  document.getElementById('archivos-seleccionados').innerHTML = ''
  document.querySelectorAll('.cat-opcion').forEach(o => o.classList.remove('seleccionado'))
  categoriaSeleccionada = ''
}

// ==========================================
// CU-02 — BUSCAR POR CÓDIGO
// ==========================================
async function buscarPorCodigo() {
  const codigo = document.getElementById('codigo-buscar').value.trim().toUpperCase()
  if (codigo.length !== 8) {
    mostrarMsg('msg-seguimiento', 'El código debe tener exactamente 8 caracteres', 'error')
    return
  }

  document.getElementById('resultado-seguimiento').innerHTML = ''
  mostrarMsg('msg-seguimiento', '', '')

  try {
    const res  = await fetch(`${API}/incidencias/codigo/${codigo}`)
    const data = await res.json()

    if (!res.ok) {
      mostrarMsg('msg-seguimiento', data.error, 'error')
      return
    }

    const archivosHtml = (data.archivos || []).map(a => {
      if (a.tipo_mime.startsWith('image/')) return `<img src="http://localhost:3001${a.url}" alt="${a.nombre_original}">`
      if (a.tipo_mime.startsWith('video/')) return `<video controls src="http://localhost:3001${a.url}"></video>`
      if (a.tipo_mime.startsWith('audio/')) return `<div style="padding:8px"><p style="font-size:12px;margin-bottom:4px">🎵 ${a.nombre_original}</p><audio controls src="http://localhost:3001${a.url}"></audio></div>`
      return ''
    }).join('')

    const historialHtml = (data.historial || []).map(h => `
      <div class="historial-item">
        <span class="badge badge-${h.estado_antes}">${etiquetaEstado(h.estado_antes)}</span>
        → <span class="badge badge-${h.estado_nuevo}">${etiquetaEstado(h.estado_nuevo)}</span>
        ${h.comentario ? `<p style="margin-top:4px; color:#555; font-size:13px">${h.comentario}</p>` : ''}
        <p style="color:#bbb; font-size:11px; margin-top:2px">${formatearFecha(h.creado_en)}</p>
      </div>
    `).join('') || '<p style="color:#999; font-size:13px">Sin cambios de estado aún.</p>'

    document.getElementById('resultado-seguimiento').innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px">
          <div>
            <p style="font-size:11px; color:#999; font-family:monospace">#${data.codigo}</p>
            <h3 style="font-size:15px">${data.categoria}</h3>
          </div>
          <span class="badge badge-${data.estado}">${etiquetaEstado(data.estado)}</span>
        </div>
        <p style="font-size:13px; margin-bottom:5px"><strong>Reportado por:</strong> ${data.nombre}</p>
        <p style="font-size:13px; margin-bottom:5px"><strong>Dirección:</strong> ${data.direccion}</p>
        <p style="font-size:13px; margin-bottom:5px"><strong>Descripción:</strong> ${data.descripcion}</p>
        <p style="font-size:13px; margin-bottom:12px"><strong>Fecha:</strong> ${formatearFecha(data.creado_en)}</p>
        ${archivosHtml ? `<p style="font-weight:bold; margin-bottom:6px">Archivos adjuntos</p><div class="media-grid">${archivosHtml}</div>` : ''}
        <p style="font-weight:bold; margin-top:14px; margin-bottom:6px">Historial de estados</p>
        ${historialHtml}
      </div>
    `
  } catch (e) {
    mostrarMsg('msg-seguimiento', 'No se pudo conectar con el servidor', 'error')
  }
}

// ==========================================
// CU-03 — PANEL ADMIN
// ==========================================
async function cargarAdmin(estadoFiltro) {
  if (estadoFiltro !== undefined) estadoAdminFiltro = estadoFiltro

  let url = `${API}/incidencias?limite=50`
  if (estadoAdminFiltro) url += `&estado=${estadoAdminFiltro}`

  try {
    const res  = await fetch(url)
    const data = await res.json()

    const contenedor = document.getElementById('lista-admin')

    if (data.datos.length === 0) {
      contenedor.innerHTML = '<p style="color:#999">No hay incidencias con ese estado.</p>'
      return
    }

    contenedor.innerHTML = data.datos.map(inc => `
      <div class="card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px">
        <div style="flex:1">
          <div style="display:flex; gap:8px; align-items:center; margin-bottom:4px; flex-wrap:wrap">
            <span style="font-family:monospace; font-size:12px; color:#999">#${inc.codigo}</span>
            <span class="badge badge-${inc.estado}">${etiquetaEstado(inc.estado)}</span>
            <strong style="font-size:13px">${inc.categoria}</strong>
          </div>
          <p style="font-size:13px; color:#555">${inc.descripcion.substring(0,80)}...</p>
          <p style="font-size:12px; color:#999">📍 ${inc.direccion} · ${formatearFecha(inc.creado_en)}</p>
        </div>
        <button class="btn btn-azul" onclick="abrirModalAdmin(${JSON.stringify(inc).replace(/"/g, '&quot;')})">
          Gestionar
        </button>
      </div>
    `).join('')
  } catch (e) {
    document.getElementById('lista-admin').innerHTML =
      '<p class="alerta alerta-error">No se pudo conectar con el servidor.</p>'
  }
}

function filtrarAdmin(estado) {
  estadoAdminFiltro = estado
  cargarAdmin()
}

// Abrir modal del operador para cambiar estado
function abrirModalAdmin(inc) {
  incidenciaEnModal = inc

  const transiciones = {
    PENDIENTE:  ['EN_PROCESO', 'RECHAZADO'],
    EN_PROCESO: ['RESUELTO',   'RECHAZADO'],
    RESUELTO:   [],
    RECHAZADO:  [],
  }
  const posibles = transiciones[inc.estado] || []

  const botonesHtml = posibles.length > 0
    ? posibles.map(e => `
        <button class="btn ${e === 'RECHAZADO' ? 'btn-rojo' : 'btn-verde'}"
                onclick="aplicarCambioEstado('${e}')">
          → ${etiquetaEstado(e)}
        </button>
      `).join('')
    : '<p style="color:#999; font-size:13px">Esta incidencia está en estado final.</p>'

  document.getElementById('modal-titulo').textContent = `Gestionar #${inc.codigo}`
  document.getElementById('modal-contenido').innerHTML = `
    <p style="font-size:13px; margin-bottom:5px">
      <strong>Estado actual:</strong>
      <span class="badge badge-${inc.estado}">${etiquetaEstado(inc.estado)}</span>
    </p>
    <p style="font-size:13px; margin-bottom:5px"><strong>Categoría:</strong> ${inc.categoria}</p>
    <p style="font-size:13px; margin-bottom:5px"><strong>Reportado por:</strong> ${inc.nombre}</p>
    <p style="font-size:13px; margin-bottom:5px"><strong>Dirección:</strong> ${inc.direccion}</p>
    <p style="font-size:13px; margin-bottom:12px"><strong>Descripción:</strong> ${inc.descripcion}</p>

    ${posibles.length > 0 ? `
      <hr style="margin-bottom:12px; border-color:#f3f4f6">
      <p style="font-weight:bold; margin-bottom:8px">Cambiar estado:</p>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px">${botonesHtml}</div>
      <div class="campo">
        <label>Comentario <span id="comentario-req" style="color:#dc2626"></span></label>
        <textarea id="admin-comentario" rows="2" placeholder="Observaciones del operador..."></textarea>
      </div>
      <div id="msg-modal"></div>
    ` : ''}
  `

  document.getElementById('overlay-modal').classList.add('visible')
}

async function aplicarCambioEstado(nuevoEstado) {
  if (!incidenciaEnModal) return

  const comentario = document.getElementById('admin-comentario')?.value.trim()

  if (nuevoEstado === 'RECHAZADO' && !comentario) {
    document.getElementById('comentario-req').textContent = '(obligatorio al rechazar)'
    mostrarMsg('msg-modal', 'Debes escribir un motivo para rechazar', 'error')
    return
  }

  try {
    const res = await fetch(`${API}/incidencias/${incidenciaEnModal.id}/estado`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ nuevo_estado: nuevoEstado, comentario }),
    })
    const data = await res.json()

    if (!res.ok) {
      mostrarMsg('msg-modal', data.error, 'error')
      return
    }

    cerrarModal()
    mostrarMsg('msg-admin', `✅ Estado actualizado a ${etiquetaEstado(nuevoEstado)}`, 'ok')
    cargarAdmin()
  } catch (e) {
    mostrarMsg('msg-modal', 'Error al actualizar', 'error')
  }
}

// ==========================================
// UTILIDADES
// ==========================================
function mostrarMsg(id, texto, tipo) {
  const el = document.getElementById(id)
  if (!el) return
  if (!texto) { el.innerHTML = ''; return }
  el.innerHTML = `<div class="alerta alerta-${tipo === 'error' ? 'error' : 'ok'}">${texto}</div>`
}

function iconoCategoria(cat) {
  const iconos = { BACHE:'🕳️', ALUMBRADO:'💡', BASURA:'🗑️', SEGURIDAD:'🚔', EMERGENCIA:'🚨' }
  return iconos[cat] || '📌'
}

function etiquetaEstado(estado) {
  const etiquetas = { PENDIENTE:'Pendiente', EN_PROCESO:'En proceso', RESUELTO:'Resuelto', RECHAZADO:'Rechazado' }
  return etiquetas[estado] || estado
}

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })
}

// Cargar incidencias al iniciar
cargarIncidencias()
